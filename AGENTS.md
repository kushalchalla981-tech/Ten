# AGENTS.md

## Project
- Name: **Ten Rupees a Ride**
- Type: Offline passenger entertainment portal (static HTML/CSS/JS + local Python server)
- Goal: Passengers connect to local Wi-Fi and open the portal in a browser (no app, no login, no mobile internet for local content).

## Run locally
- Windows: double-click `start_server.bat` (runs `server.py` on port 8000)
- Open: `http://localhost:8000`
- Phone (same Wi-Fi): `http://<laptop-ip>:8000` (server prints detected IP)

## Key files
- Pages: `index.html`, `audio.html`, `news.html`, `games.html`, `videos.html`
- Styles: `css/style.css`
- Logic: `js/script.js`
- Local content data: `js/content-data.js`
- Server (static + media scan API): `server.py`

## Media folders
- `audio/` and `videos/` are kept in git, but media files are ignored by `.gitignore`.
- Put local media files in those folders; `server.py` auto-scans supported formats and the UI refreshes/picks them up.

## Notes
- Keep the project offline-friendly (no external CDN/fonts/APIs required for core use).
- Do not commit copyrighted media files.
- Prefer small, clear changes; test by running the local server and opening pages.
