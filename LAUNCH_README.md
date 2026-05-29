# EarthSong Launch App (launch-mvp)

This is the **small public launch app only** — not the full Just Say Hello development codebase.

## Launch flow

Home → Plant hello (`/plant/1`) → World map → Membership email → Community

## Deploy on Replit

1. Create a **new GitHub repo** (e.g. `just-say-hello-launch`)
2. Push **this branch only**:
   ```bash
   git push origin launch-mvp
   ```
   Then on GitHub: create repo and push this branch as its `main`,  
   **or** import `just-say-hello` and select branch **`launch-mvp`**.

3. In Replit **Secrets** (lock icon or Tools → Secrets):
   - `DATABASE_URL` — your Neon PostgreSQL URL (same as local `.env`)
   - `SESSION_SECRET` — long random string
   - `NODE_ENV` — `production` (for Deploy)

4. Click **Deploy** (uses `npm run build` + `npm start` from `.replit`)

## Local dev

```bash
npm install
npm run dev
```

Open http://localhost:3001

## What's included

- Trimmed client pages (launch routes only)
- Slim server (`server/launch-routes.ts`) — greetings, map, contacts, comments, auth
- No groups migration (avoids Render/Replit P3009 issues)
- Resend optional — app runs without email keys

## Full dev app

Keep building the full app on branch `feat/groups-plant-elder` in the main repo.  
Do **not** merge dev into this branch unless you intend to expand the launch app.
