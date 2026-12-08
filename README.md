# Bashi Dental Clinic – Medicine Stock (website / home-screen app)

A simple black and blue website for tracking medicine stock. No backend, no login, no database to pay for:
all data is stored on the phone that uses it.

## Features
- Medicine list with one-tap **+ / −** (never below 0)
- Add, edit, delete medicines
- **Search** by name
- **Filters:** All, Low stock, Expiring (within 30 days or already expired)
- **Expiry dates** with red "Expired" and amber "Expires in N days" badges
- Per-medicine **low-stock level** (default 5); the count turns red at or below it
- **Export / Import backup**: export shares a file to WhatsApp (or downloads it), import restores it
- Installs on the home screen and works offline

## Files
```
index.html, styles.css, app.js     the app
manifest.webmanifest, sw.js        home-screen install + offline support
icons/                             app icons
vercel.json                        Vercel settings
```

## Deploy on Vercel
1. Put this folder's contents in a GitHub repo (`git init`, `git add .`, `git commit`, then push).
2. Go to vercel.com → **Add New → Project** → import the repo.
3. Framework Preset: **Other**. Leave build command and output directory empty. Click **Deploy**.
4. Open the `.vercel.app` link on your Android phone in Chrome.

## Add to home screen (Android, Chrome)
Open the link → menu **⋮** → **Install app** (or **Add to Home screen**). Use that icon from then on.

## Backups – important
Data lives only in your phone's browser storage. Clearing browser data, uninstalling, or changing phones erases it.
- **Export backup** → choose WhatsApp → send it to yourself ("Message yourself"). Do this weekly.
- **Import backup** → pick the saved file. It replaces the current list. If the file came from WhatsApp, save/download it to your phone first, then pick it.

The website address is public, but your stock data never leaves your phone, so others who open the link see an empty list.

## Run locally
`python3 -m http.server 8000` then open http://localhost:8000
