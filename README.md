# MOST DANGEROUS HAJI SHOAIB V5.0

WhatsApp automation starter built with Node.js, Baileys and Express.

## Requirements
- Node.js 20+
- A WhatsApp account you are authorized to connect
- A server that can keep a Node.js process running

## Setup
1. Extract the project.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Set `OWNER_NUMBER` (international format, digits only).
5. Set a long, private `DASHBOARD_TOKEN`.
6. Run `npm start`.
7. Open `http://localhost:3000` for the dashboard.

## Pair Code
Set `PAIRING_NUMBER` in `.env` before first connection, or call the protected endpoint:

`POST /api/pair` with header `x-dashboard-token: YOUR_TOKEN` and JSON:
`{"phone":"923001234567"}`

Pairing is available only while WhatsApp is not already registered. Enter the returned code in WhatsApp > Linked devices > Link with phone number.

## Modes
- `public`: commands are available to everyone.
- `private`: commands are restricted to the owner.
- `both`: owner commands remain private; general commands are public.

Change `BOT_MODE` in `.env` and restart.

## Included commands
- `!menu`
- `!ping`
- `!alive`
- `!mode public|private|both` (owner only)

## Dashboard API
- `GET /api/health`
- `GET /api/status`
- `GET /api/logs`
- `POST /api/pair` (protected)
- `POST /api/mode` (protected)

All API endpoints except health require `x-dashboard-token` for sensitive actions. Keep the token secret and use HTTPS when deployed publicly.

## Deployment
Works on Railway and other Node.js hosts. Set the environment variables in the host dashboard, use `npm start`, and attach a persistent volume for `auth_info/` and `data/`. Without persistent storage, WhatsApp sessions and JSON data may be lost on redeploy.

## Important
- Do not commit `.env`, `auth_info/`, or session credentials.
- Use only accounts and groups where you have permission.
- Avoid spam, unsolicited bulk messaging, and abusive automation.
- This is a starter foundation, not a promise of uninterrupted WhatsApp availability. Baileys is an unofficial WhatsApp Web integration; protocol changes can require updates.
