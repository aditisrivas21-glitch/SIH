# AgriQ frontend

A plain HTML/CSS/JS frontend for the procurement-backend Express API, styled to match
the AgriQ dashboard mock (sage-green palette, pill nav, stat cards, quick actions).
No build step — open it with any static file server and it talks directly to your
backend over `fetch`.

## Pages
- `index.html` — farmer dashboard (hero, live stat cards, quick actions, why-AgriQ)
- `login.html` / `register.html` — farmer auth
- `book.html` — pick a centre + date, see live slot availability, reserve a token
- `status.html` — live booking timeline (Booked → Checked-in → Procured → Payment → Paid)
- `centre.html` — operator view: see who's being served, advance the queue, check in the
  next token, and seed new centres for a demo

## Run it

1. **Backend** — from `backend/`:
   ```
   npm install   # already has node_modules bundled, but harmless to re-run
   node server.js
   ```
   ⚠️ **Heads-up:** `backend/.env` has `MONGO_URI` and `PORT` but no `JWT_SECRET`.
   `authController.js` signs tokens with `process.env.JWT_SECRET`, so register/login
   will currently throw until you add a line like:
   ```
   JWT_SECRET="something-long-and-random"
   ```

2. **Frontend** — from this folder, serve it statically (fetch calls need `http://`,
   not `file://`):
   ```
   npx serve .
   # or: python3 -m http.server 5500
   ```
   Then open the printed URL (e.g. `http://localhost:5500`).

3. If your backend isn't on `http://localhost:5000`, edit `js/config.js`:
   ```js
   window.API_BASE = "https://your-backend-url/api";
   ```

## Notes on how data maps to the UI
- The dashboard's "Today's queue" and "Your status" cards use real numbers from
  `/api/slots` and `/api/bookings/:id` — nothing is faked.
- "Procurement centre" shows whichever centre you last booked (or the first one
  returned by `/api/centers`) since the backend doesn't store farmer geolocation —
  there's no real "nearest centre" distance to show yet.
- The centre view's "Add a centre" form hits `POST /api/centers`, which the backend
  comments mark as a demo/seed endpoint (no auth on it) — fine for a hackathon, worth
  locking down before anything real goes through it.
