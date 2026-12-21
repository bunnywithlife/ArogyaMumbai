const path = require("node:path");
const { randomBytes, timingSafeEqual } = require("node:crypto");
const dotenv = require("dotenv");
const express = require("express");
const session = require("express-session");
const bcrypt = require("bcryptjs");

dotenv.config({ path: path.join(__dirname, ".env") });

if (!process.env.SESSION_SECRET) {
    throw new Error("Set SESSION_SECRET in hospital-management/.env before starting the server.");
}

const database = require("./lib/database");

const app = express();
const port = Number(process.env.PORT || 3000);
const defaultLatitude = 19.076;
const defaultLongitude = 72.8777;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.disable("x-powered-by");
app.use(express.urlencoded({ extended: false, limit: "10kb" }));
app.use(express.json({ limit: "10kb" }));
app.use("/assets", express.static(path.join(__dirname, "assets")));
app.use(
    session({
        name: "find-your-slots.sid",
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
            maxAge: 1000 * 60 * 60 * 8,
        },
    })
);

app.use((req, res, next) => {
    if (!req.session.csrfToken) {
        req.session.csrfToken = randomBytes(32).toString("hex");
    }

    res.locals.csrfToken = req.session.csrfToken;
    res.locals.currentUser = req.session.user || null;
    res.locals.currentPath = req.path;
    next();
});

function asyncRoute(handler) {
    return (req, res, next) => {
        Promise.resolve(handler(req, res, next)).catch(next);
    };
}

function csrfProtection(req, res, next) {
    const submitted = req.body?._csrf;
    const expected = req.session.csrfToken;

    if (
        typeof submitted !== "string"
        || typeof expected !== "string"
        || submitted.length !== expected.length
        || !timingSafeEqual(Buffer.from(submitted), Buffer.from(expected))
    ) {
        return res.status(403).render("error", {
            title: "Request expired",
            message: "Refresh the page and try again.",
        });
    }

    next();
}

function roleDashboard(role) {
    const dashboards = {
        patient: "/patient/dashboard",
        doctor: "/doctor/dashboard",
        admin: "/admin/dashboard",
    };
    return dashboards[role] || "/login";
}

function requireLogin(req, res, next) {
    if (!req.session.user) {
        return res.redirect("/login");
    }
    next();
}

function requireRole(role) {
    return (req, res, next) => {
        if (!req.session.user) {
            return res.redirect("/login");
        }
        if (req.session.user.role !== role) {
            return res.redirect(roleDashboard(req.session.user.role));
        }
        next();
    };
}

function validEmail(value) {
    return typeof value === "string"
        && value.length <= 254
        && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validCoordinates(latitudeValue, longitudeValue) {
    if (
        typeof latitudeValue !== "string"
        || typeof longitudeValue !== "string"
        || latitudeValue.trim() === ""
        || longitudeValue.trim() === ""
    ) {
        return null;
    }

    const latitude = Number(latitudeValue);
    const longitude = Number(longitudeValue);

    if (
        !Number.isFinite(latitude)
        || !Number.isFinite(longitude)
        || latitude < -90
        || latitude > 90
        || longitude < -180
        || longitude > 180
    ) {
        return null;
    }

    return { latitude, longitude };
}

function renderLogin(res, { error = "", email = "", registered = false, status = 200 } = {}) {
    return res.status(status).render("login", { error, email, registered });
}

app.get("/", (req, res) => {
    res.render("home");
});

app.get("/login", (req, res) => {
    if (req.session.user) {
        return res.redirect(roleDashboard(req.session.user.role));
    }
    renderLogin(res, { registered: req.query.registered === "1" });
});

app.post("/login", csrfProtection, asyncRoute(async (req, res) => {
    const email = typeof req.body.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";

    if (!validEmail(email) || password === "") {
        return renderLogin(res, { error: "Email or password is incorrect.", email, status: 400 });
    }

    const user = database.prepare(
        "SELECT id, full_name, password_hash, user_role, status FROM users WHERE email = ? LIMIT 1"
    ).get(email);
    const passwordHash = user?.password_hash?.replace(/^\$2y\$/, "$2b$");
    const passwordMatches = user && passwordHash
        ? await bcrypt.compare(password, passwordHash)
        : false;

    if (!passwordMatches || user.status !== "active") {
        return renderLogin(res, {
            error: "Email or password is incorrect, or the account is not active.",
            email,
            status: 401,
        });
    }

    await new Promise((resolve, reject) => {
        req.session.regenerate((error) => error ? reject(error) : resolve());
    });
    req.session.user = {
        id: Number(user.id),
        name: user.full_name,
        role: user.user_role,
    };
    res.redirect(roleDashboard(user.user_role));
}));

app.get("/register", (req, res) => {
    if (req.session.user) {
        return res.redirect(roleDashboard(req.session.user.role));
    }
    res.render("register", { errors: [], fullName: "", email: "" });
});

app.post("/register", csrfProtection, asyncRoute(async (req, res) => {
    const fullName = typeof req.body.full_name === "string" ? req.body.full_name.trim() : "";
    const email = typeof req.body.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";
    const confirmation = typeof req.body.password_confirmation === "string"
        ? req.body.password_confirmation
        : "";
    const errors = [];

    if (fullName === "" || Array.from(fullName).length > 120) {
        errors.push("Enter your name (up to 120 characters).");
    }
    if (!validEmail(email)) {
        errors.push("Enter a valid email address.");
    }
    if (Array.from(password).length < 8) {
        errors.push("Use a password with at least 8 characters.");
    }
    if (password !== confirmation) {
        errors.push("The passwords do not match.");
    }

    if (errors.length > 0) {
        return res.status(400).render("register", { errors, fullName, email });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = database.prepare(
        "INSERT INTO users (full_name, email, password_hash, user_role, status) VALUES (?, ?, ?, 'patient', 'active') ON CONFLICT(email) DO NOTHING"
    ).run(fullName, email, passwordHash);
    if (result.changes === 0) {
        return res.status(409).render("register", {
            errors: ["An account with that email already exists."],
            fullName,
            email,
        });
    }

    res.redirect("/login?registered=1");
}));

app.post("/logout", requireLogin, csrfProtection, (req, res, next) => {
    req.session.destroy((error) => {
        if (error) {
            return next(error);
        }
        res.clearCookie("find-your-slots.sid", { httpOnly: true, sameSite: "lax" });
        res.redirect("/");
    });
});

app.get("/patient/dashboard", requireRole("patient"), (req, res) => {
    res.render("patient-dashboard");
});

app.get("/doctor/dashboard", requireRole("doctor"), (req, res) => {
    res.render("doctor-dashboard");
});

app.get("/admin/dashboard", requireRole("admin"), (req, res) => {
    res.render("admin-dashboard");
});

app.get("/patient/appointments", requireRole("patient"), (req, res) => {
    res.render("placeholder", {
        title: "Appointments",
        description: "Appointment booking and history will be connected here.",
    });
});

app.get("/patient/schemes", (req, res) => {
    res.render("placeholder", {
        title: "Health schemes",
        description: "Healthcare scheme information will be listed here.",
    });
});

app.get("/admin/appointments", requireRole("admin"), (req, res) => {
    res.render("placeholder", {
        title: "Manage appointments",
        description: "Admin appointment management will be connected here.",
    });
});

app.get("/admin/doctors", requireRole("admin"), (req, res) => {
    res.render("placeholder", {
        title: "Manage doctors",
        description: "Doctor account management will be connected here.",
    });
});

function findHospitals(latitude, longitude) {
    const rows = database.prepare(
        `SELECT
            h.id,
            h.name,
            h.address,
            h.latitude,
            h.longitude,
            GROUP_CONCAT(DISTINCT d.name ORDER BY d.name) AS departments
        FROM hospitals h
        LEFT JOIN hospital_departments hd ON h.id = hd.hospital_id
        LEFT JOIN departments d ON hd.department_id = d.id
        GROUP BY h.id, h.name, h.address, h.latitude, h.longitude
        ORDER BY h.name ASC`
    ).all();

    return rows.map((hospital) => {
        const radians = (degrees) => degrees * Math.PI / 180;
        const latitudeDelta = radians(hospital.latitude - latitude);
        const longitudeDelta = radians(hospital.longitude - longitude);
        const startLatitude = radians(latitude);
        const endLatitude = radians(hospital.latitude);
        const haversine = Math.sin(latitudeDelta / 2) ** 2
            + Math.cos(startLatitude) * Math.cos(endLatitude)
            * Math.sin(longitudeDelta / 2) ** 2;
        const distance = 6371 * 2 * Math.atan2(
            Math.sqrt(Math.min(1, haversine)),
            Math.sqrt(Math.max(0, 1 - haversine))
        );

        return {
            ...hospital,
            distance_km: Math.round(distance * 10) / 10,
        };
    }).sort((left, right) => left.distance_km - right.distance_km);
}

app.get("/hospitals", (req, res, next) => {
    try {
        const hospitals = findHospitals(defaultLatitude, defaultLongitude);
        res.render("hospitals", {
            hospitals,
            error: "",
            usingDefaultLocation: true,
        });
    } catch (error) {
        next(error);
    }
});

app.post("/hospitals/location", csrfProtection, (req, res, next) => {
    const coordinates = validCoordinates(req.body.lat, req.body.lng);

    if (!coordinates) {
        return res.status(400).render("hospitals", {
            hospitals: [],
            error: "The location coordinates were invalid. Please try again.",
            usingDefaultLocation: false,
        });
    }

    try {
        const hospitals = findHospitals(coordinates.latitude, coordinates.longitude);
        res.render("hospitals", {
            hospitals,
            error: "",
            usingDefaultLocation: false,
        });
    } catch (error) {
        next(error);
    }
});

app.get("/health", (req, res) => {
    database.prepare("SELECT 1").get();
    res.json({ status: "ok", database: "connected" });
});

app.use((req, res) => {
    res.status(404).render("error", {
        title: "Page not found",
        message: "The requested page does not exist.",
    });
});

app.use((error, req, res, next) => {
    console.error(error);
    if (res.headersSent) {
        return next(error);
    }

    let message = "Something went wrong. Check the server terminal for details.";
    if (error.code === "ERR_SQLITE_CANTOPEN") {
        message = "The local SQLite database file could not be opened. Check SQLITE_PATH and folder permissions.";
    } else if (error.code?.startsWith("ERR_SQLITE_")) {
        message = "The local SQLite database could not complete this request. Check the server terminal for details.";
    }

    res.status(500).render("error", { title: "Server error", message });
});

app.listen(port, () => {
    console.log(`Find Your Slots is running at http://localhost:${port}`);
});

module.exports = app;
