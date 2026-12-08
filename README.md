# Bashi Dental Clinic – Stock Tracker (website / home-screen app)

A simple black and blue website for tracking stock. No backend, no login, no database to pay for:
all data is stored on the phone that uses it.

## Sections
The main page has three independent sections: **Dental**, **Cosmetics** and **Hair**.
Each has its own list, search, filters and counts. The home cards show item count plus low-stock and expiring alerts.

## Features (inside each section)
- One-tap **+ / −** (never below 0)
- Add, edit, delete items
- **Search** by name
- **Filters:** All, Low stock, Expiring (within 30 days or already expired)
- **Expiry dates** with red "Expired" and amber "Expires in N days" badges
- Per-item **low-stock level** (default 5); the count turns red at or below it
- Installs on the home screen and works offline

## Backup (on the main page)
- **Export backup** → share to WhatsApp (send it to yourself) or download. It contains all three sections.
- **Import backup** → pick the saved file. It replaces all lists. Old single-list backups are loaded into Dental only.
- Data lives only in your phone's browser storage; clearing browser data or changing phones erases it. Export weekly.

## Upgrading from the single-list version
Open the updated site once. Your existing list moves into **Dental** automatically; Cosmetics and Hair start empty.

## Files
```
index.html, styles.css, app.js     the app
manifest.webmanifest, sw.js        home-screen install + offline support
icons/                             app icons
vercel.json                        Vercel settings
```

## Deploy on Vercel
1. Push this folder's contents to a GitHub repo.
2. vercel.com → **Add New → Project** → import the repo → Framework Preset **Other** → **Deploy**.
3. Later updates: push to GitHub and Vercel redeploys automatically.

## Add to home screen (Android, Chrome)
Open the link → menu **⋮** → **Install app**.

## Run locally
`python3 -m http.server 8000` then open http://localhost:8000
