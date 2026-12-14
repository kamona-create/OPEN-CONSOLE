# Open Console

**Open Console** is a local party-games platform where the TV/PC browser is the shared screen and every phone becomes a controller.

The current MVP is designed to run on a home Wi-Fi network (LAN). No online hosting is required.

> **ملخص سريع بالعربية:** شغّل السيرفر من `Server` بـ `npm run dev`، وشغّل العميل من `client` بـ `npm run dev -- --host`. افتح `localhost:5173` على الشاشة واختر **Screen**، وافتح رابط الشبكة على الموبايل واختر **Phone** واكتب كود الغرفة. التفاصيل الكاملة والـ troubleshooting في [`guide/guide.txt`](guide/guide.txt).

## What is inside

- Room codes for joining from phones
- First player to join becomes the host
- Screen is display-only; all controls are on the phone
- Arabic / English UI with RTL / LTR toggle
- Three games:
  - Imposter
  - Fastio
  - Draw & Guess

## Project structure

```text
client/          React + TypeScript + Vite frontend
Server/          Node.js + Socket.IO realtime server
shared/types.ts  Shared client/server contract
guide/           Quick run guide and troubleshooting notes
```

## Requirements

- Node.js 18+ and npm
- A TV/PC browser for the screen
- Phone browsers on the same Wi-Fi network

## Run locally

### 1. Install dependencies

Open two terminals in the project folder.

Terminal 1 — server:
```bash
cd Server
npm install
```

Terminal 2 — client:
```bash
cd client
npm install
```

### 2. Start the server

Terminal 1:
```bash
cd Server
npm run dev
```

You should see:
```text
open-console server listening on http://0.0.0.0:3001
```

### 3. Start the client

Terminal 2:
```bash
cd client
npm run dev -- --host
```

Vite prints two URLs:

- `http://localhost:5173` — use this on the TV/PC screen
- `http://<your-computer-ip>:5173` — use this on phones on the same Wi-Fi

### 4. Play

1. On the TV/PC, open `http://localhost:5173`.
2. Choose **Screen**.
3. On each phone, open `http://<your-computer-ip>:5173`.
4. Choose **Phone**, enter the player name and room code, then join.
5. The first player is the host. The host selects the game and starts it from the phone.

## Windows / portable Node note

On the current development machine, Node is available as a portable install:

```text
C:\Users\pc\nodejs
```

If `npm` is not recognized in PowerShell, use:

```powershell
$env:PATH = "C:\Users\pc\nodejs;" + $env:PATH
npm.cmd install
npm.cmd run dev
```

On a normal machine with Node installed globally, plain `npm` works.

## Firewall

If phones cannot load the client URL, allow ports `5173` and `3001` in Windows Firewall.

Run PowerShell as Administrator:

```powershell
New-NetFirewallRule -DisplayName "Open Console Dev 5173" -Direction Inbound -Action Allow -Protocol TCP -LocalPort 5173 -Profile Any; New-NetFirewallRule -DisplayName "Open Console Dev 3001" -Direction Inbound -Action Allow -Protocol TCP -LocalPort 3001 -Profile Any
```

## Stop the app

In each terminal, press:

```text
Ctrl + C
```

If the processes remain, see `guide/guide.txt`.

## Notes

- All devices must be on the same Wi-Fi network.
- The screen never controls the game; the phone does.
- The screen shows the room, lobby, and game display only.
