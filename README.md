# Ten Rupees a Ride

**Ten Rupees a Ride** is a simple offline entertainment and information portal for train passengers. It is designed for an ASIP college project demo.

Passengers connect their phone or laptop to the same local Wi-Fi network as the host computer, open the portal in a browser, and access locally stored content — no app install, no login, and no mobile internet required for the local content.

## Project concept

- **Name:** Ten Rupees a Ride
- **Tagline:** Your Journey. Your Entertainment.
- **Purpose:** Provide offline entertainment and information through an onboard Wi-Fi network.
- **How it works:** A local central server hosts the website and media files. Devices on the same network open the portal using the host computer's local IP address.

## Features

- Responsive dark-themed passenger portal (mobile-first)
- Audio section with local audio player and playlist
- News & Information section with locally stored sample articles
- Games section with two offline browser games:
  - Tic-Tac-Toe (2 Players / Vs Computer)
  - Journey Quiz
- Videos section with local video player
- Works over a local network server (Python HTTP server)
- No external fonts, CDNs, APIs, or cloud services

## Folder structure

```text
Ten-Rupees-A-Ride/
|-- index.html
|-- start_server.bat
|-- README.md
|-- css/
|   `-- style.css
|-- js/
|   |-- content-data.js
|   `-- script.js
|-- audio/
|   |-- station-chime.wav      (sample audio)
|   `-- calm-journey.wav       (sample audio)
|-- videos/
|   `-- sample-journey.mp4     (sample video)
|-- images/
|   `-- logo.svg
|-- games/
|   `-- README.md
`-- content/
    `-- README.md
```

## Requirements

- A Windows laptop/PC with **Python 3** installed
- A phone (Android/iPhone) or another laptop for testing
- Both devices connected to the **same Wi-Fi network**
- A modern browser (Chrome, Edge, Firefox, etc.)

> **Note:** Python 3 is used only to run the local server. The website itself is plain HTML, CSS, and JavaScript.

## How to run the project (Windows)

### 1. Open the project folder

Place the `Ten-Rupees-A-Ride` folder on your laptop.

### 2. Start the local server

Double-click:

```text
start_server.bat
```

This starts a local server on port **8000**.

You should see a message like:

```text
Serving HTTP on 0.0.0.0 port 8000 (http://0.0.0.0:8000/) ...
```

Keep this window open while testing.

### 3. Open on the laptop (host computer)

Open a browser and go to:

```text
http://localhost:8000
```

or

```text
http://127.0.0.1:8000
```

## How to find your laptop's local IPv4 address

You need this so your phone can open the portal.

1. Connect your laptop to Wi-Fi.
2. Open **Command Prompt**.
3. Run:

```bat
ipconfig
```

4. Find your active Wi-Fi adapter (usually **Wireless LAN adapter Wi-Fi**).
5. Look for:

```text
IPv4 Address. . . . . . . . . . . : 192.168.x.x
```

6. Use that IP address.

Example (your IP will be different):

```text
http://192.168.1.10:8000
```

> **Do not hardcode this IP into the project.** It changes depending on the network.

## How to test on an Android phone

1. Make sure the laptop server is running (`start_server.bat`).
2. Connect your Android phone to the **same Wi-Fi network** as the laptop.
3. Open Chrome (or any browser) on the phone.
4. Type the laptop's local IP address and port in the address bar:

```text
http://LAPTOP-IP-ADDRESS:8000
```

Example:

```text
http://192.168.1.10:8000
```

5. The Ten Rupees a Ride portal should load.
6. Test navigation, audio, news, games, and videos.

### If the phone cannot connect

- Confirm both devices are on the same Wi-Fi.
- Confirm the server window is still running.
- Confirm you used the correct IPv4 address (not `localhost` on the phone).
- Check Windows Firewall: when Python starts the server, allow access on private networks if prompted.
- If needed, temporarily allow Python through Windows Defender Firewall for private networks.
- Try disabling mobile data on the phone so it uses Wi-Fi only.
- Make sure you typed `http://` and port `:8000`.

## Testing checklist

Use this checklist during the demo/test. Record actual results (do not assume pass).

### Basic setup

- [ ] Project folder opens correctly
- [ ] `start_server.bat` starts without errors
- [ ] Portal loads on laptop at `http://localhost:8000`

### Phone/network test

- [ ] Phone connected to same Wi-Fi network
- [ ] Portal loads on phone using `http://LAPTOP-IP-ADDRESS:8000`
- [ ] Navigation links work on phone
- [ ] Layout looks readable on phone screen

### Content tests

- [ ] Home page loads correctly
- [ ] Audio track list displays
- [ ] Audio plays and pause/next/previous work
- [ ] News articles open and display local content
- [ ] Tic-Tac-Toe works (2 Players and Vs Computer)
- [ ] Journey Quiz works and shows score/result
- [ ] Video plays locally

### Offline/local behavior test

- [ ] Disconnect internet access (mobile data/WAN) but keep local Wi-Fi/hotspot active
- [ ] Portal still loads from local server
- [ ] Local audio/video/content still works

## What to record during testing

Create a simple test log while demonstrating the project:

| Test item | Result (Pass/Fail) | Notes |
|---|---|---|
| Laptop portal load |  |  |
| Phone portal load |  |  |
| Navigation |  |  |
| Audio playback |  |  |
| Video playback |  |  |
| Tic-Tac-Toe |  |  |
| Quiz |  |  |
| Offline (no internet, local Wi-Fi active) |  |  |

Also record:

- Number of successful phone connections:
- Portal loading time (approx):
- Audio interruptions (yes/no, details):
- Video buffering (yes/no, details):
- Number of connected devices tested:
- Errors observed:
- How errors were recovered/fixed:

## Adding your own local content

### Add audio

1. Copy `.mp3` or `.wav` files into the `audio/` folder.
2. Open `js/content-data.js`.
3. Add a new entry to `AUDIO_TRACKS`, for example:

```js
{
  title: "My Track",
  artist: "Local File",
  src: "audio/my-track.mp3",
  duration: "3:20"
}
```

### Add video

1. Copy `.mp4` (recommended) files into the `videos/` folder.
2. Open `js/content-data.js`.
3. Add a new entry to `VIDEO_ITEMS`.

### Add news/info

Edit the `NEWS_ARTICLES` array in `js/content-data.js`. Keep content local and clearly labeled if it is sample/demo content.

## Important notes

- No login/registration is used.
- No external APIs, CDNs, or online fonts are required.
- Sample media and articles are included for demo/testing.
- Use only content you have permission to distribute in a real deployment.
- This project is for educational/demo purposes.

## Troubleshooting

- **`py`/`python` not recognized:** Install Python 3 and make sure "Add Python to PATH" is selected.
- **Port 8000 already in use:** Close the other server window, or edit `start_server.bat` to use another port (for example 8080).
- **Phone can't open page:** Check same Wi-Fi, correct IP, firewall settings, and that the server is running.
- **Audio/video doesn't play:** Confirm the file exists in the correct folder and the path in `js/content-data.js` matches exactly.
