# ArogyaMumbai — Centralized Hospital Slot, Fare & Scheme Grid

A centralized web portal for Mumbai hospitals where residents can:
- Search live doctor & procedure availability across **Govt/BMC**, **Charitable Trust**, and **Private** hospitals
- Filter by **Mumbai Zone**, **Locality**, **Nearest Station**, **Max Price (₹0 Free to ₹3L+)**, **Govt Scheme Quota**, **Available Today**, **Blood Bank / ICU / Ambulance**, and **Find Nearest (GPS)**
- Compare transparent procedure prices across hospital tiers in the **Price Guide**
- Explore all hospitals on an interactive **Mumbai Hospital & Locality Map**
- Check eligibility and required documents for **11 Government Health Schemes** (`MJPJAY`, `AB-PMJAY`, `BMC-HBT`, `CMRF-MH`, `JSSK`, `ESIC`, `CGHS`, `PMNDP`, `RBSK`, `PMBJP`, `ABHA`)
- Create an account, manage a **Family Master List**, book slots, and view/cancel **Hospital Tokens**

## Files
- `index.html` — Main app shell & views
- `styles.css` — Civic healthcare design system & responsive layout
- `data.js` — Mumbai hospitals, localities, procedures, government schemes, and EN/HI/MR translations
- `map.js` — Interactive SVG Mumbai geography & hospital availability map
- `app.js` — Search/filtering engine, booking flow, `localStorage` account & appointment persistence

## Run Locally
```bash
python3 -m http.server 4173
```
Then open `http://localhost:4173`.
