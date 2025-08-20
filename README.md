# Goods In App

A lightweight React app to capture a photo of incoming goods and log details (courier, units, location, etc.).
Exports a CSV log and is mobile-friendly. Uses Tailwind (via CDN) for styling.

## Quick start (local)
```bash
npm install
npm run dev
# open the URL shown (usually http://localhost:5173)
```

## Deploy (Vercel or Netlify)

### Vercel
1. Create a new Vercel project and import this folder (or push to GitHub and import the repo).
2. Framework preset: **Vite** (auto).
3. Build command: `npm run build`
4. Output directory: `dist`
5. Deploy — you'll get a shareable URL.

### Netlify
1. New site from Git > pick your repo (or drag & drop the folder on Netlify Drop).
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Deploy.

## Notes
- Photos are stored as Base64 in memory only (not uploaded). For production, upload to object storage and store a URL instead.
- The CSV export excludes the raw photo to keep file sizes small.
