# Open Console

Open Console is a local party-games platform: the TV/PC browser is the shared screen, and each player's phone is their controller.

## How it works

1. Open the client on a TV or PC browser and choose **Screen**
2. The screen creates a room and shows a room code
3. Players open the same client on their phones, choose **Phone**, then enter the code and their name
4. The first player to join becomes the host and picks the game from their phone
5. The game runs on the big screen while phones send the input

## Games (MVP)

- **Imposter** — everyone gets the same secret word except one player
- **Fastio** — fast quiz, speed earns pointss
- **Draw & Guess** — one player draws, the others guess

## Stack

- `client/` — React + TypeScript + Vite
- `server/` — Node.js + Socket.IO (TypeScript, run with `tsx`)
- `shared/types.ts` — shared client/server contract

## important!!
this project only avilable on pc/laptop and local only. wait for updates soon
## Run locally (LAN MVP)

Install dependencies:

```bash
cd client && npm install
cd ../server && npm install
```

Start the server (terminal 1):

```bash
cd server
npm run dev
```

Start the client (terminal 2):

```bash
cd client
npm run dev -- --host
```

Then:

- open the client URL on the TV/PC and pick **Screen**
- open the same URL on phones (same Wi-Fi) and pick **Phone**

The Vite dev server proxies `/socket.io` to `http://localhost:3001`

## Notes

- The screen is display-only. Game controls are on the phone
- The first player to joiin a room is the host
- UI supports English and Arabic (toggle in the top bar)

## License

See `LICENSE`

