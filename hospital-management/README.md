# Find Your Slots

The application backend uses Node.js, Express, EJS, and a local SQLite database. It does not need MySQL, XAMPP, or phpMyAdmin to run.

## Setup

Use Node.js 22.5 or later.

1. Copy `.env.example` to `.env`.
2. Set `SESSION_SECRET` to a random private value. You can generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
3. From this folder, install dependencies and start the application:

```powershell
npm install
npm start
```

Open `http://localhost:3000`. Use `/register` and `/login`. The app creates `data/hospital.sqlite` and its tables automatically. `/health` confirms the local database is available.

## First hospital administrator

After `.env` is configured, set `ADMIN_INITIAL_PASSWORD` in the terminal and run `npm run create-admin`. The script prompts for the administrator's name and email and creates only the first admin account. Do not put this password in a committed file.

## Database notes

- Patient registration inserts an account in `users`; passwords are hashed with bcrypt.
- Roles remain `patient`, `doctor`, and `admin`; dashboards are protected by Express session middleware.
- The SQLite schema is in `database/sqlite.sql`. It initializes automatically on server start.
- The hospitals page uses `hospitals`, `departments`, and `hospital_departments`. Add real hospital data before expecting results; the schema does not seed sample hospitals.
- Appointment booking and status management are still placeholders.
- MySQL data from phpMyAdmin is not copied into SQLite. The imported MySQL database is left untouched.
- Keep `.env` private. The old PHP config file is no longer used.
