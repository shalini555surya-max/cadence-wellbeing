# Cadence Wellbeing

A mobile-first, single-process Node.js + Express wellbeing web app.

## Features
- Daily mood, energy (1–5), focus and reflection check-in
- Optional browser voice dictation using Web Speech API
- Guided breathing: 4–4–4–4 box breathing and 4–7–8 calm breathing
- Custom daily micro-habits, one-tap completion and daily progress ring
- Gratitude journal with inward/outward prompts and date search
- Seven-day mood/energy/habit completion insight endpoint and visual trend view
- Dark/light theme toggle

## Run locally
Requires Node.js 18 or newer.

```bash
npm install
npm start
```
Open `http://localhost:3000`.

## Storage and deployment
- Port: `process.env.PORT` (fallback 3000)
- Data: `process.env.DATA_DIR` (fallback `./data`)
- The data directory is created automatically.
- No Dockerfile or external database credentials required.
- Configure a persistent writable data directory/volume on your hosting platform so entries survive redeploys.
- Start command: `npm start`

## API
- `GET /api/health`
- `GET, POST /api/checkins`
- `GET, POST /api/habits`
- `PATCH /api/habits/:id/toggle`
- `DELETE /api/habits/:id`
- `GET, POST /api/journal`
- `GET /api/insights`

## Privacy and production readiness
This is a prototype, not a clinical or emergency service. It currently stores all data in one JSON file and does not provide user accounts or per-user data separation. Do not collect real sensitive journal entries from multiple users until authentication, authorization, HTTPS, backups, retention/deletion controls, and per-user storage are implemented. Browser voice dictation depends on browser/device support and may process audio using the browser provider's speech service.
