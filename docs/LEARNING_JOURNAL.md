# Learning Journal

A running log of what's been covered, so progress (and gaps) stay visible across
phases. Add to this at the end of each phase — don't rewrite history.

---

## Phase 1 — Planning, architecture & environment setup

**Concepts covered**
- Monorepo vs. multi-repo, and why a modular monolith fits a solo learning project.
- npm workspaces (`"workspaces"` in root `package.json`) for managing two apps as one.
- Layered backend architecture: routes → controllers → services → models.
- The difference between `frontend/src/assets` (bundled by Vite) and
  `frontend/public` (served as-is, used for the owner's photo).
- `.env.example` vs `.env`: documenting required config without committing secrets.
- Why MongoDB (document model) suits a product catalogue with varying specs per
  category, and why a managed service (Atlas) reduces ongoing ops work.

**Technologies touched**
- Node.js, Express, Mongoose (not yet connected to a real database)
- React, Vite, React Router
- npm workspaces, `concurrently`

**Files created**
- Root: `package.json`, `.gitignore`, `.editorconfig`, `README.md`
- `docs/`: `ARCHITECTURE.md`, `ROADMAP.md`, `EXTERNAL_SERVICES_AND_COSTS.md`,
  `RISKS.md`, this file, `PROGRESS_CHECKLIST.md`
- `backend/`: `package.json`, `.env.example`, `src/index.js`, `src/app.js`,
  `src/config/db.js`, `src/routes/healthRoutes.js`, `src/controllers/healthController.js`
- `frontend/`: `package.json`, `.env.example`, `index.html`, `vite.config.js`,
  `src/main.jsx`, `src/App.jsx`, `src/pages/Home.jsx`, `src/i18n/en.json`,
  `src/i18n/mr.json`, `public/images/owner-shivaji-jadhav.webp`

**APIs implemented**
- `GET /api/health` → `{ status: "ok" }` (confirms the backend is reachable; nothing
  else yet)

**Errors resolved**
- None yet — this is the first working skeleton.

**Tests completed**
- Manual: started both dev servers, confirmed `/api/health` responds, confirmed the
  Vite dev server renders the placeholder Home page.

**Pending learning topics (for later phases)**
- Password hashing & JWTs (Phase 3)
- OAuth 2.0 / OpenID Connect token verification (Phase 4)
- Secure OTP generation, hashing, and rate limiting (Phase 4)
- Mongoose schema design & indexing (Phase 3/5)
- Google Maps Routes API integration (Phase 7)
- Payment gateway integration & webhook verification (Phase 8)
- Role-based access control (Phase 9/10)
- Automated testing with mocked services (Phase 12)

### Practical task (try this yourself)

1. Open the repo in VS Code, open a PowerShell terminal at the project root.
2. Run `npm install`, then `npm run dev`.
3. Visit `http://localhost:5173` — you should see the Renuka Enterprises placeholder
   homepage.
4. Open `http://localhost:5000/api/health` in a second browser tab — you should see
   `{"status":"ok"}`.
5. Stop both with `Ctrl+C` in the terminal.

### Interview / viva questions

1. What is the difference between a monorepo and a multi-repo setup, and what
   trade-off does a monorepo make?
2. Why does `backend/src/config/db.js` exist with a `connectDB()` function that is
   never called yet — what would calling it require?
3. Why is `.env` gitignored while `.env.example` is committed?

### Completion checklist

- [ ] I can explain, in my own words, what each top-level folder (`backend`,
      `frontend`, `docs`) is for.
- [ ] I ran `npm run dev` and saw both the frontend and backend start.
- [ ] I hit `/api/health` and understood what response it gave and why.
- [ ] I know where the owner's photo currently lives and why it isn't shown on the
      site yet.

---

## Phase 2 — Logo, branding & responsive frontend

**Concepts covered**
- Hand-authoring an SVG logo with `<path>` shapes instead of using a raster
  image — why this keeps the mark crisp at any size and editable as plain text.
- Design tokens: putting every color/spacing/font value in one CSS file
  (`tokens.css`) as custom properties (`--color-navy`, etc.) so the rest of the
  app references names, never hardcoded hex values.
- Mobile-first responsive CSS: base styles target small screens; a
  `@media (min-width: 768px)` block layers on desktop-only changes (inline nav,
  two-column About section) rather than the other way around.
- The classic "hamburger menu" pattern: the nav links always exist in the DOM;
  a CSS class toggled by a small bit of React state (`useState`) decides
  whether they're visible inline (desktop) or as a dropdown (mobile).
- Centralizing business identity (`config/business.js`) so components read
  from one object instead of repeating the address/phone/bio in multiple
  files — a deliberate stepping-stone toward the Phase 9 admin settings page.
- Visual QA with a headless browser (Playwright): screenshotting the real
  rendered page at both desktop and mobile viewport widths, and simulating a
  click on the hamburger button, instead of trusting the code by eye.

**Technologies touched**
- Hand-written SVG, CSS custom properties, CSS Grid/Flexbox, `prefers`-style
  responsive media queries
- React `useState` for simple UI state (menu open/closed)
- Playwright (headless Chromium) for screenshot-based verification

**Files created**
- `frontend/public/brand/`: `logo-primary(.svg/.png)`, `logo-primary-dark`,
  `logo-icon`, `logo-icon-dark`, `favicon.svg`, `favicon.ico`, favicon PNGs
- `frontend/src/styles/tokens.css`, `frontend/src/styles/global.css`
- `frontend/src/config/business.js`
- `frontend/src/components/`: `Header.jsx`/`.css`, `Footer.jsx`/`.css`, `Layout.jsx`
- `frontend/src/pages/Home.jsx`/`.css` (rewritten: hero, brands strip, About
  section with the owner's photo, Phase-2 notice)
- `docs/BRAND.md`

**Errors resolved**
- First version of the mobile nav appeared *beside* the hamburger button
  instead of dropping below it — caused by `.site-header__inner` being a
  non-wrapping flex row. Fixed by adding `flex-wrap: wrap` to the header row
  and `flex-basis: 100%` to the nav, so it wraps onto its own full-width line
  when open. Caught by screenshotting the open menu state, not by reading the
  CSS.

**Tests completed**
- `npm run build` (production build) with no errors, twice (before and after
  the mobile-nav CSS fix)
- Manual + Playwright-screenshot verification at 1280px (desktop) and 390px
  (mobile) widths, including clicking the hamburger open

**Pending learning topics (unchanged, for later phases)**
- Password hashing & JWTs, OAuth/OIDC, OTP security, Mongoose schema design,
  Maps Routes API, payment gateway + webhooks, RBAC, automated testing —
  see Phase 1's list; none of these were touched in Phase 2.

### Practical task (try this yourself)

1. Open `frontend/src/styles/tokens.css` and change `--color-green` to a
   different hex value, save, and look at the running dev server — notice
   every green accent (CTA button, footer headings, tagline) updates at once.
2. Open the site at a narrow browser width (or your phone) and tap the
   hamburger icon — confirm the menu drops down and each link closes it.
3. Open `frontend/src/config/business.js` and change one of the phone
   numbers — confirm it updates in the footer without touching `Footer.jsx`.

### Interview / viva questions

1. Why define colors as CSS custom properties (`--color-navy`) instead of
   writing `#0F2A4D` directly in each component's stylesheet?
2. What does "mobile-first" mean in `@media (min-width: 768px)`, and what
   would change if it were `max-width` instead?
3. The mobile nav bug: why did `flex-wrap: wrap` on the parent fix where the
   child landed, instead of changing something on the nav element itself?

### Completion checklist

- [ ] I can point to the one file that controls the site's brand colors.
- [ ] I resized my browser (or used dev tools' device toolbar) and watched the
      nav switch from inline links to a hamburger menu.
- [ ] I can explain why the owner's photo and bio come from
      `config/business.js` rather than being typed directly into `Home.jsx`.

---

## Phase 3 — Database, backend & authentication

**Concepts covered**
- Why passwords are never stored as-is: hashing with `bcryptjs` (salt rounds —
  a dial between "safe" and "fast") and comparing via a one-way function,
  never `===`.
- JWTs (JSON Web Tokens): what's inside one (header, payload, signature), why
  they're "stateless" (the server re-verifies the signature each request
  instead of checking a session store), and the tradeoff that follows — a
  stateless token can't be instantly revoked server-side without extra work.
- Layered auth code: controller (HTTP in/out) → service (business rules) →
  model (data) — and why controllers never touch Mongoose directly.
- Role-based access control (RBAC) as composable middleware:
  `requireAuth` then `requireRole("admin")`, so routes declare their own
  access rules in one line.
- Generic error messages as a security practice: "Invalid email or password"
  regardless of which part was actually wrong, so the error itself can't be
  used to find out which emails are registered.
- Mongoose's default behavior of *buffering* queries when there's no DB
  connection yet (so a request just hangs) instead of failing immediately —
  and why a small `requireDb` middleware checking `readyState` is needed to
  fail fast with a proper error instead.
- The limits of this remote coding session: it runs in a container whose
  network is restricted to an allowlist that doesn't include MongoDB Atlas,
  and MongoDB's own wire protocol isn't something an HTTPS-only proxy can
  tunnel anyway — so "code is correct and unit-tested" and "verified against
  a real database" are two different claims, and only the first could be made
  honestly from inside this session.

**Technologies touched**
- `bcryptjs` (password hashing), `jsonwebtoken` (JWT sign/verify)
- Node's built-in `node:test` + `node:assert/strict` test runner (no extra
  test framework dependency needed for this scope)
- Mongoose schemas, unique indexes, connection `readyState`

**Files created**
- `backend/src/models/User.js`
- `backend/src/utils/password.js`, `jwt.js`, `validators.js` (+ matching
  `*.test.js` files for each)
- `backend/src/services/authService.js`
- `backend/src/controllers/authController.js`, `backend/src/routes/authRoutes.js`
- `backend/src/middleware/authMiddleware.js`, `backend/src/middleware/requireDb.js`
- `docs/ATLAS_SETUP.md` (how to create a free Atlas cluster and test this
  phase's auth flow on your own machine)

**APIs implemented**
- `POST /api/auth/register` → `{ user, token }` or a validation/duplicate error
- `POST /api/auth/login` → `{ user, token }` or a generic invalid-credentials error
- `GET /api/auth/me` (requires `Authorization: Bearer <token>`) → `{ user }`

**Errors resolved**
- First version of `/api/auth/register` hung indefinitely with no database
  connected, because Mongoose buffers queries by default instead of failing
  fast. Caught by actually sending a request against a DB-less server (not
  just reading the code), fixed by adding `requireDb` middleware, re-verified
  the same request now returns a `503` in ~20ms instead of hanging.
- On the owner's machine, `mongodb+srv://` failed with
  `querySrv ECONNREFUSED` — their network blocks the DNS "SRV" record type
  specifically, even though normal browsing and even git worked fine.
  Diagnosed by resolving the same records via Google's DNS-over-HTTPS (which
  isn't blocked, since it's just HTTPS) to prove the records themselves were
  fine, then worked around it by switching to the standard `mongodb://`
  connection string with explicit hostnames — no SRV lookup needed at all.
- PowerShell's `curl` is really `Invoke-WebRequest` in disguise, and even the
  real `curl.exe` had its JSON body mangled by PowerShell's own
  quote-reprocessing. Switched to PowerShell's native `Invoke-RestMethod` +
  `ConvertTo-Json`, which sidesteps the whole problem.

**Tests completed**
- 11 automated unit tests (`node --test src/utils/*.test.js`), all passing:
  password hashing/verification (3), JWT sign/verify/tamper/missing-secret (3),
  validators (5)
- Manual: server starts and `/api/health` stays reachable with no `MONGODB_URI`
  set; `/api/auth/register` returns a fast `503` in that same state
- **Done, on the owner's machine**: a real register → login → authenticated
  `/me` round trip against the live Atlas cluster, with the `/me` response
  manually inspected (`Format-List`) to confirm no password field is ever
  returned. Two real bugs surfaced and were fixed along the way — see below.

**Pending learning topics (for later phases)**
- OAuth 2.0 / OpenID Connect token verification, secure OTP generation/
  storage/rate-limiting (Phase 4)
- Admin dashboard UI consuming `requireRole("admin")` (Phase 9)
- Automated integration testing against a real or in-memory database
  (Phase 12 — this phase deferred it; see the network-limits note above)

### Practical task (try this yourself)

1. Follow `docs/ATLAS_SETUP.md` end to end: create the free cluster, fill in
   `backend/.env`, and run the four `curl` commands (register, login, me,
   duplicate-register).
2. In MongoDB Atlas's "Browse Collections" view, find the user document you
   just created and look at `passwordHash` — confirm it's a long unreadable
   string, not your actual password.
3. Try registering with a password under 8 characters and read the error
   response — find the exact line of code that produced that message.

### Interview / viva questions

1. Why is a JWT called "stateless," and what's the practical downside of that
   compared to a server-side session?
2. Why does `loginUser()` return the exact same error message whether the
   email doesn't exist or the password is wrong?
3. What would have happened on `/api/auth/register` if `requireDb` didn't
   exist and the database connection dropped mid-session?

### Completion checklist

- [x] I created a free MongoDB Atlas cluster and connected the backend to it.
- [x] I registered a user and confirmed the response contains a token but
      never a password.
- [ ] I can explain, in my own words, the difference between `authController`,
      `authService`, and the `User` model, and why each exists separately.
- [x] I manually promoted a user to `"admin"` in Atlas and understand why
      that's a stopgap until Phase 9's admin dashboard exists.
