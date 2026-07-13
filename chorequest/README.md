# Quest Board

A full-stack rebuild of the "Quest Board" family chore app — a gamified chore tracker where kids turn in chores for rupees (100 rupees = $1.00), parents grade and approve submissions, and weekly streaks carry real consequences.

## Stack

- **server/** — Express + better-sqlite3 REST API. Persists kids, chores, submissions, contacts, parent PIN, and consequence tiers in `server/questboard.db`.
- **client/** — React 19 + Vite + Tailwind CSS. Talks to the API over `/api/*` (proxied to the server in dev).

## Features

- **Board** — per-kid chore list grouped by category (Indoor/Outdoor/Kitchen/Personal/Pet), cooldowns, turn-in flow, live balance and weekly streak status, and an SMS "notify a parent" banner.
- **Approve** (parent PIN gated) — grade each pending submission (Great job / Decent / Half-assed / No credit / Reject + penalty).
- **Weekly Report** (parent PIN gated) — 7-day streak calendar per kid with consequence tier and weekly point total.
- **Ledger** — running balance per kid, cash-out to "real money," and recent history.
- **Settings** (parent PIN gated) — rename kids, set kid/parent PINs, parent phone numbers for SMS, edit consequence text, and manage the chore list.

## Running locally

```bash
# terminal 1 — API on :4000
cd chorequest/server
npm install
npm run dev

# terminal 2 — frontend on :5173
cd chorequest/client
npm install
npm run dev
```

Open http://localhost:5173. Default kid PIN is `0000` for every kid; default parent PIN is `1234` — change both in Settings before real use.

## Building for production

```bash
cd chorequest/client
npm run build   # outputs client/dist
```

Serve `client/dist` as a static site and run `chorequest/server` (set `PORT` and point the frontend's `VITE_API_BASE` at the deployed API URL) behind it.
