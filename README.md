# ArogyaMumbai — Centralized Hospital Slot, Fare & Scheme Grid
admin key -zntFacQjDK8EPXQ/xnN+KOXzvj6StGoWp1jft2o+3+A=
A demonstration web portal and Node.js + SQLite backend concept for Mumbai hospitals where visitors can:
- Explore illustrative hospital listings and sample doctor/procedure availability across **Govt/BMC**, **Charitable Trust**, and **Private** hospitals
- Filter by **Mumbai Zone**, **Locality**, **Nearest Station**, **Max Price (₹0 Free to ₹3L+)**, **Govt Scheme Quota**, **Available Today**, **Blood Bank / ICU / Ambulance**, and **Find Nearest (GPS)**
- Compare transparent procedure prices across hospital tiers in the **Price Guide**
- Explore all hospitals on an interactive **Mumbai Hospital & Locality Map**
- Review general scheme information and documents for **11 Government Health Schemes** (`MJPJAY`, `AB-PMJAY`, `BMC-HBT`, `CMRF-MH`, `JSSK`, `ESIC`, `CGHS`, `PMNDP`, `RBSK`, `PMBJP`, `ABHA`)
- Explore demo account, family-list, booking-token, and backend flows stored in SQLite (`arogyamumbai.db`)
- Monitor registered users, active login sessions, and all appointments in the **Backend / Admin** tab

> **Demo safety:** Hospital/provider information, doctors, prices, slots, bed counts, and scheme details are illustrative and unverified. The app is not integrated with hospitals or scheme eligibility systems. Booking creates a demo token only. Do not enter real personal, medical, ABHA, or payment information.

## Tech Stack
- **Frontend**: HTML5, Vanilla CSS, Vanilla JS + interactive SVG Mumbai map
- **Backend**: Node.js (`>=22.5`), Express, built-in `node:sqlite` (`arogyamumbai.db`)

## Run Locally
```bash
npm install
npm start
```
Then open `http://localhost:4173`.

### Demo Credentials
- **Demo Patient Account**: `ananya.patil@example.com` / `demo` (or click **Use Demo Account**)
- **Local Backend / Admin Tab Passcode**: `admin123` (or set `ADMIN_KEY` env var). Production requires `ADMIN_KEY`.

## Deploy to Render
1. Push this repository to GitHub and create a Render Blueprint from `render.yaml`.
2. The Blueprint generates a private `ADMIN_KEY` automatically. Never use the local demo passcode in production.
3. This Blueprint uses Render's free web service. It has no persistent disk, so SQLite data can be lost when the service restarts or redeploys; use it for temporary demos only.

### Backend API Endpoints
- `GET /api/health` — Database & record count health check
- `POST /api/auth/signup` / `POST /api/auth/login` / `POST /api/auth/logout` / `GET /api/auth/me`
- `POST /api/family` / `DELETE /api/family/:id`
- `GET /api/appointments` / `POST /api/appointments` / `PATCH /api/appointments/:pnr/cancel`
- `GET /api/admin/stats` (header `x-admin-key: <ADMIN_KEY>`) — Registered users, active sessions, and all appointments
