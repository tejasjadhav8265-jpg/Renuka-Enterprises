# Architecture — Phase 1

This document explains *how* the project is structured and *why*, in plain language.
Read it alongside the actual folders — it's a map, not a spec written in isolation.

## 1. Monorepo, not many repos

Everything lives in one Git repository, split into three top-level folders:

```
backend/   → the API server (Node.js + Express)
frontend/  → the website customers/admin/delivery staff use (React + Vite)
docs/      → documentation, roadmap, learning material (this folder)
```

**Why one repo instead of two?** Because right now there is one developer (you),
learning as you go. One repo means one `git clone`, one place to look for everything,
and no risk of frontend and backend code drifting out of sync in separate histories.
If the project ever grows a team or needs independent deploy pipelines, splitting
later is possible — but premature splitting now would just mean more overhead for no
benefit. This is called a **modular monolith**: one deployable "thing" at the
repository level, but cleanly separated internally.

## 2. npm workspaces

The root `package.json` declares `"workspaces": ["frontend", "backend"]`. This is a
built-in npm feature (no extra tool needed) that lets you run `npm install` **once**
at the root, and npm installs both `frontend/` and `backend/` dependencies, linking
them intelligently. `npm run dev` at the root uses the `concurrently` package to start
both dev servers in one terminal, each with its own colored log prefix.

## 3. Backend structure (`backend/src/`)

```
config/       → how the app connects to the outside world (database, future 3rd-party keys)
models/       → Mongoose schemas — the shape of data in MongoDB (User added in Phase 3)
routes/       → URL → controller mapping (e.g. "GET /api/health" → healthController)
controllers/  → request handling logic — reads the request, calls services, sends a response
middleware/   → code that runs *before* a controller (auth checks, rate limiting, etc.)
services/     → business logic and third-party integrations (OTP, payments, Maps API, etc.)
utils/        → small reusable helper functions
```

This is a standard **layered architecture**. The point: a request comes into a
`route`, gets handled by a `controller`, which may call a `service` (e.g. "send an
OTP") that may use a `model` (e.g. "save this order"). Each layer has one job, so when
something breaks, you know which folder to look in.

Right now only `src/index.js` (starts the server), `src/app.js` (configures Express)
and one real route (`GET /api/health`) exist — everything else is an empty folder
with a `.gitkeep` placeholder so Git tracks the folder structure before there's code
in it.

## 4. Frontend structure (`frontend/src/`)

```
components/  → small reusable UI pieces (buttons, cards, nav bar — none yet)
pages/       → one file per route/screen (Home.jsx is the only one so far)
context/     → React Context providers (future: auth state, cart state, language)
services/    → functions that call the backend API (e.g. fetch products)
assets/      → images, icons used *inside* React components (bundled by Vite)
i18n/        → English/Marathi text files (stubbed now, used from Phase 2+ onward)
```

Note the difference between `frontend/src/assets/` and `frontend/public/images/`:
anything in `public/` is served as-is at a fixed URL (good for the owner's photo,
favicon, etc.) — Vite does not process it. Anything in `src/assets/` gets bundled and
optimized by Vite, and must be `import`ed into a component to be used.

## 5. Database: MongoDB Atlas

MongoDB (a document database) fits this project well because products have varying
specs per category (an inverter has VA/wattage, a battery has Ah/voltage) — a flexible
document shape avoids a rigid SQL table-per-category design. **Atlas** is MongoDB's
managed cloud service: no server to patch or back up yourself, a generous free tier to
start, and built-in backups once you're on a paid tier. `backend/src/index.js` now calls
`connectDB()` at startup — see `docs/ATLAS_SETUP.md` for getting a real connection string.
If the database isn't connected, the server still starts (so `/api/health` stays up),
but anything under `/api/auth/*` returns a fast `503` instead of hanging — see
`backend/src/middleware/requireDb.js`.

## 6a. Authentication (Phase 3 — backend only)

This phase builds the *API*, not the login screen — the actual login/register
*pages* arrive in Phase 4 together with Google Sign-In and OTP, so all three
auth methods can share one UI.

- **Password storage**: `backend/src/models/User.js` stores only `passwordHash`
  (via `bcryptjs`, 12 salt rounds — see `backend/src/utils/password.js`). The
  plain-text password is never stored, logged, or returned in any response.
- **Login tokens**: `backend/src/utils/jwt.js` issues a signed JWT (JSON Web
  Token) containing just the user's id and role — nothing sensitive. It's
  **stateless**: the server verifies the signature and expiry on each request
  instead of looking up a session in a database, which is why a JWT can't be
  "logged out" server-side without extra bookkeeping (a tradeoff worth knowing,
  revisited if Phase 4 needs it).
- **Layering**: `authController.js` (handles HTTP request/response) →
  `authService.js` (business rules: validation, duplicate checks, password
  hashing, generic error messages) → `User` model (data). Controllers never
  touch Mongoose directly — this keeps business logic testable independent of
  Express.
- **RBAC**: `backend/src/middleware/authMiddleware.js` exports `requireAuth`
  (any logged-in user) and `requireRole(...roles)` (specific roles only) —
  used together, e.g. `requireAuth, requireRole("admin")`, to protect routes
  Phase 9's admin dashboard will add.
- **Generic error messages**: login failures always say "Invalid email or
  password," whether the email doesn't exist or the password is wrong — this
  stops an attacker from using the error message to discover which emails are
  registered.

## 6. Environment variables (`.env.example`)

Both `backend/` and `frontend/` have a `.env.example` file. This lists **every**
variable the whole 13-phase project will eventually need (database URL, JWT secret,
Google OAuth keys, Cloudinary keys, email/SMS provider keys, payment gateway keys,
Google Maps key) — with no real values. This is a common convention: `.env.example` is
committed to Git so anyone (including future-you) knows what to configure; the real
`.env` file (with actual secrets) is listed in `.gitignore` and never committed.

## 7. What's deliberately *not* built yet

No authentication, no database models, no payment code, no product catalogue, no
delivery pricing, no admin dashboard. Building these now — before the foundations are
explained and tested — would violate the "no uncontrolled, all-at-once generation"
instruction and would leave you with code you don't understand. Each phase in
[`ROADMAP.md`](ROADMAP.md) adds exactly one working layer.
