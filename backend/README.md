# Procurement Backend (Member 1)

Node.js + Express + MongoDB backend for the farmer procurement/queue system.

## 1. Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:
- `MONGO_URI` — get a free cluster at https://www.mongodb.com/cloud/atlas (takes 2 min), or use a local MongoDB.
- `JWT_SECRET` — any random string.

## 2. Run

```bash
npm run dev     # with nodemon (auto-restart)
# or
npm start
```

Server runs on `http://localhost:5000`. Visit `/` for a health check.

## 3. Deploy (do this FIRST, even before logic is done)

Push to GitHub, then deploy on [Render](https://render.com) or [Railway](https://railway.app):
- Build command: `npm install`
- Start command: `npm start`
- Add the same env vars (`MONGO_URI`, `JWT_SECRET`, `PORT`) in the dashboard.

Share the live URL with the team immediately — frontend/SMS members need it to start integrating.

## 4. API Reference

### Auth
| Method | Endpoint | Body | Notes |
|---|---|---|---|
| POST | `/api/register` | `{ name, phone, password, aadhaarMock, village, cropType }` | Returns farmer + JWT token |
| POST | `/api/login` | `{ phone, password }` | Returns farmer + JWT token |

### Centers
| Method | Endpoint | Body | Notes |
|---|---|---|---|
| GET | `/api/centers` | — | List all centers |
| POST | `/api/centers` | `{ name, location, dailyCapacity }` | Use to seed 2–3 demo centers |

### Slots
| Method | Endpoint | Notes |
|---|---|---|
| GET | `/api/slots?centerId=<id>&date=YYYY-MM-DD` | Auto-creates the slot on first request using the center's `dailyCapacity` |

### Bookings
| Method | Endpoint | Auth | Body | Notes |
|---|---|---|---|---|
| POST | `/api/bookings` | Bearer token | `{ slotId }` | `farmerId` comes from the token. Atomic — won't overbook a full slot. Auto-generates `tokenNumber`. |
| GET | `/api/bookings/:id` | — | — | Fetch one booking |
| PATCH | `/api/bookings/:id/status` | — | `{ status }` | status ∈ `Booked, Checked-in, Procured, Payment Initiated, Paid, Cancelled` |

### Queue (admin/center-facing)
| Method | Endpoint | Notes |
|---|---|---|
| GET | `/api/queue/:centerId/current` | Whoever is currently "Checked-in" (being served) |
| POST | `/api/queue/:centerId/next` | Marks current as "Procured", returns the next "Booked" token to check in |

## 5. Auth header for protected routes

```
Authorization: Bearer <token>
```

## 6. Notifications hook (for Member 5)

Every status change (booking created, status updated, queue advanced) calls
`notifyFarmer(phone, message)` in `utils/notify.js`. Member 5 only needs to
edit that ONE file to plug in a real SMS provider (Twilio, Fast2SMS, MSG91, etc.) —
no other file needs to change.

## 7. Demo flow to test end-to-end

```
1. POST /api/register          → get token
2. POST /api/centers           → create a center (once, for seeding)
3. GET  /api/slots?centerId=&date=   → get/create today's slot
4. POST /api/bookings          → book (Bearer token) → get tokenNumber
5. PATCH /api/bookings/:id/status  { "status": "Checked-in" }
6. GET  /api/queue/:centerId/current   → confirm you're being served
7. POST /api/queue/:centerId/next      → marks Procured, shows next token
8. PATCH /api/bookings/:id/status  { "status": "Payment Initiated" }
9. PATCH /api/bookings/:id/status  { "status": "Paid" }
```

## 8. Folder structure

```
backend/
├── config/db.js              # MongoDB connection
├── models/                   # Mongoose schemas
├── controllers/               # Route logic
├── routes/                   # Express routers
├── middleware/auth.js        # JWT protect middleware
├── utils/notify.js           # SMS hook (Member 5 edits this)
└── server.js                 # Entry point
```
