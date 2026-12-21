const path = require("node:path");
const readline = require("node:readline/promises");
const { stdin, stdout } = require("node:process");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");

dotenv.config({ path: path.join(__dirname, "..", ".env") });

const database = require("../lib/database");
const terminal = readline.createInterface({ input: stdin, output: stdout });

async function main() {
    const fullName = (await terminal.question("Admin full name: ")).trim();
    const email = (await terminal.question("Admin email: ")).trim().toLowerCase();
    const password = process.env.ADMIN_INITIAL_PASSWORD;

    if (fullName === "" || Array.from(fullName).length > 120) {
        throw new Error("Enter a name of up to 120 characters.");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
        throw new Error("Enter a valid email address.");
    }
    if (typeof password !== "string" || Array.from(password).length < 8) {
        throw new Error("Set ADMIN_INITIAL_PASSWORD to a password with at least 8 characters.");
    }

    const admins = database.prepare(
        "SELECT COUNT(*) AS count FROM users WHERE user_role = 'admin'"
    ).get();
    if (Number(admins.count) > 0) {
        throw new Error("An admin account already exists; this setup script only creates the first admin.");
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const result = database.prepare(
        "INSERT INTO users (full_name, email, password_hash, user_role, status) VALUES (?, ?, ?, 'admin', 'active') ON CONFLICT(email) DO NOTHING"
    ).run(fullName, email, passwordHash);
    if (result.changes === 0) {
        throw new Error("That email address is already registered.");
    }

    stdout.write("Admin account created. You can now sign in at /login.\n");
}

main()
    .catch((error) => {
        console.error(error.message);
        process.exitCode = 1;
    })
    .finally(() => {
        terminal.close();
        database.close();
    });
