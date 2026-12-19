<div align="center">

# Ten Rupees a Ride

### Offline entertainment for every train passenger

**A local Wi-Fi portal that brings audio, reading, games, and video to passengers' own phones — with no app, no login, and no mobile internet required.**

</div>

<br/>

<img src="images/banner.svg" alt="Ten Rupees a Ride banner" width="100%" />

---

## Visual preview

<div align="center">
  <img src="images/preview/portal-preview.svg" alt="Portal preview snapshot" width="100%" />
</div>

### Live flow (motion)

<div align="center">
  <img src="images/preview/flow-motion.svg" alt="Animated flow showing phone, local Wi-Fi server, and portal content" width="100%" />
</div>

### 3D concept view

<div align="center">
  <img src="images/preview/coach-3d.svg" alt="3D concept view of onboard portal inside a train coach" width="100%" />
</div>

---

## Why this matters

Train journeys are long, but mobile internet is not reliable across routes. Many passengers have a smartphone, but they do not have consistent signal, storage for downloads, or the patience for apps and sign-ups.

**Ten Rupees a Ride** turns onboard Wi-Fi into a simple passenger amenity: connect, open a browser, and start enjoying content instantly.

## The idea

> **Your Journey. Your Entertainment.**

A small onboard server hosts a lightweight web portal over local Wi-Fi. Passengers use the device they already carry — their phone — and access curated content locally.

- No app download
- No account or OTP
- No mobile data
- No internet dependency for local content
- Works on ordinary phone browsers

## What passengers get

| Experience | What it offers |
|---|---|
| **Audio** | Local music/audio playback with a simple browser player |
| **News & Info** | Readable travel/info content stored locally |
| **Games** | Offline browser games (Tic-Tac-Toe, Journey Quiz) |
| **Videos** | Local video playback from the onboard server |

## What makes it practical

- **Low-friction access:** open a URL in a browser.
- **Offline-first:** content is served from a local machine/server on the same network.
- **Low-cost stack:** plain HTML, CSS, JavaScript, and Python standard library.
- **Portable demo:** runs on a Windows laptop today; can be adapted to a small onboard server/device.
- **Local control:** content can be curated for route, language, safety messages, tourism, or announcements.

## How it works

```text
Passenger phone/tablet/laptop
        |
        | connects to local Wi-Fi
        v
  Onboard Wi-Fi / hotspot
        |
        | opens http://<local-server-ip>:8000
        v
  Ten Rupees a Ride local server (Python)
        |
        +-- Web portal (HTML/CSS/JS)
        +-- Audio files (local)
        +-- Video files (local)
        +-- News/info content (local)
```

## Quick demo (Windows)

### 1. Start the local server

Double-click:

```bat
start_server.bat
```

The server starts on port `8000` and shows the local network URL.

### 2. Open on the host laptop

```text
http://localhost:8000
```

### 3. Open on a phone (same Wi-Fi)

Find the laptop IP shown by the server, then open:

```text
http://<laptop-ip>:8000
```

Example:

```text
http://172.17.36.63:8000
```

## Project structure

```text
Ten/
├── index.html          # Home page
├── audio.html          # Audio page
├── news.html           # News & info page
├── games.html          # Games page
├── videos.html         # Videos page
├── server.py           # Local Python server + media scan API
├── start_server.bat    # Windows launcher
├── css/
│   └── style.css
├── js/
│   ├── script.js
│   └── content-data.js
├── images/
│   └── logo.svg
├── audio/              # Local audio files (not committed)
├── videos/             # Local video files (not committed)
├── content/
└── games/
```

## Add content locally

Place media files in the local folders:

- `audio/` — `.mp3`, `.wav`, `.ogg`, `.m4a`, `.aac`, `.flac`, `.mp4`
- `videos/` — `.mp4`, `.webm`, `.ogg`, `.mov`, `.m4v`

When running with `server.py`, the portal scans these folders and makes new files available automatically.

> Media files are intentionally not committed to this repository. Add licensed/local files on the host machine before demo or deployment.

## Designed for real-world constraints

- **Patchy internet:** local content works without external connectivity.
- **Passenger convenience:** browser-based access, no onboarding.
- **Device diversity:** responsive UI for phones and laptops.
- **Operational simplicity:** lightweight stack, easy to run and explain.
- **Content control:** can be refreshed with approved local content.

## Responsible use

- Use only media/content with proper rights and permissions.
- Keep passenger-facing content appropriate and clearly labeled.
- Do not treat cost estimates as proof of commercial viability without field validation.
- Validate performance with real multi-device load tests before deployment.

## Roadmap

- Admin content management for routes/languages
- Passenger information and safety announcements
- Usage analytics (privacy-respecting, local)
- Better captive-portal onboarding for onboard Wi-Fi
- Field pilots with measured load, cost, and passenger feedback

## Built with

- HTML
- CSS
- JavaScript
- Python (standard library `http.server`)

---

<div align="center">

**Ten Rupees a Ride**  
*Simple. Local. Passenger-first.*

</div>
