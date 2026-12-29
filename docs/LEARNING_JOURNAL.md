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

## Phase 4 — Google Sign-In, email OTP & mobile OTP

**Concepts covered**
- Why a brand-new "channel" (Google, email OTP, mobile OTP) doesn't need a
  brand-new user table — `passwordHash`, `mobile`, and `googleId` all became
  *optional* on the one `User` model, with `authService` (not the schema)
  enforcing which combination is actually valid for each sign-up path.
- The difference between "exists" and "usable": the new `active` flag is
  the single source of truth the rest of the app should check, recomputed
  in one place (`recomputeActive()`) instead of scattered `if` checks.
- Why OTPs use `crypto.randomInt`, not `Math.random()` — the latter is a
  fast, predictable pseudo-random generator meant for simulations/games,
  never for anything security-sensitive, because its output can in
  principle be predicted.
- Defense in depth on a 6-digit code: hashing alone isn't enough (10^6
  guesses is nothing for a computer) — a resend cooldown, an hourly send
  cap, and a max-attempts-per-code lockout all have to work together.
- The notification **provider abstraction** pattern: `otpService` calls
  `sendEmail()`/`sendSms()` and never knows or cares whether that's really
  going out or just being printed to a terminal — swapping dev→real
  delivery is a `.env` change, not a code change.
- The real security reason Google Sign-In can't just "match by email" and
  auto-link accounts: an attacker could register a victim's email with a
  password of their own choosing (never verifying it, since they don't own
  that inbox) — auto-linking would hand them continued access once the real
  owner later signs in with Google. The fix: only auto-link when the
  existing account's email is already *verified*.
- Separating **pure decision logic** from the database/network code around
  it (`decideGoogleAuthAction()`) specifically to make a branch-heavy,
  security-relevant decision unit-testable without a real database or a
  real Google token — the same instinct as Phase 3's `validateRegistration()`.
- OAuth ID tokens vs. the authorization-code OAuth flow: this app uses
  Google Identity Services' button, which hands the frontend a signed ID
  token directly — no client secret, no server-side code exchange, just
  server-side signature verification of a token the frontend already has.

**Technologies touched**
- `google-auth-library` (Google ID token verification)
- `node:crypto`'s `randomInt` (cryptographically secure random numbers)
- MongoDB TTL indexes (`expireAfterSeconds`) — letting the database itself
  clean up old OTP challenge documents instead of a manual cleanup job
- Google Identity Services' client-side JS SDK (the "Sign in with Google"
  button)
- React Context (`AuthContext`) for app-wide auth state, with the JWT
  persisted in `localStorage`

**Files created**
- `backend/src/models/OtpChallenge.js`, `backend/src/utils/otp.js` (+ test)
- `backend/src/services/otpService.js`
- `backend/src/services/notifications/{emailProvider,smsProvider,notificationService}.js`
- `backend/src/services/googleAuthDecision.js` (+ test), `googleAuthService.js`
- `backend/src/controllers/otpController.js`, `profileController.js`
- `backend/src/middleware/rateLimit.js`
- `frontend/src/context/AuthContext.jsx`
- `frontend/src/services/apiClient.js`, `authApi.js`
- `frontend/src/pages/Login.jsx`, `Register.jsx`, `VerifyAccount.jsx` (+ CSS)
- `frontend/src/components/GoogleSignInButton.jsx`
- `docs/GOOGLE_OAUTH_SETUP.md` (how to create a free Google OAuth Client ID
  and test this phase's Google Sign-In on your own machine)

**APIs implemented**
- `POST /api/auth/google` → verifies a Google ID token, logs in / links /
  creates an account, or refuses an unsafe auto-link
- `POST /api/auth/otp/request` / `POST /api/auth/otp/verify` (authenticated)
- `PATCH /api/auth/profile/mobile` (authenticated, for Google-only accounts)

**Errors resolved**
- `[GSI_LOGGER]: The given origin is not allowed for the given client ID`:
  appeared even with "Authorized JavaScript origins" correctly saved in
  Google Cloud Console. Turned out to be Google's own edge servers taking
  unusually long (well over the normal few-minutes propagation window) to
  apply the setting everywhere — a "nudge" (removing and re-adding the same
  origin) resolved it, confirming it was never a config mistake.
- Google button rendered on first mount but not after a client-side route
  change (e.g. clicking "Register" from elsewhere in the app, no full page
  reload) — only a hard refresh made it reappear. Root cause: Google's
  `renderButton()` was being called in the same tick as mount, before the
  freshly-routed-to container had necessarily finished layout. Fixed by
  deferring the render call with `setTimeout(fn, 0)` in
  `GoogleSignInButton.jsx`, giving the browser a moment to finish attaching/
  painting the DOM node first.

**Tests completed**
- 10 new automated unit tests (`node --test`), all passing — 21 total with
  Phase 3's: OTP code format/randomness, OTP hash/verify round-trip, and
  every branch of the Google account-linking decision (login/link/create/
  conflict), including the security-critical "don't auto-link an
  unverified account" case
- Manual (this session): full `npm run build`, backend boot + route
  mounting verified via curl (health/register/google all respond
  correctly without a database), and the new Login/Register/VerifyAccount
  pages + header auth state visually verified via Playwright at desktop
  and mobile widths — including a real register attempt against a DB-less
  backend, confirming the error surfaces cleanly in the UI instead of
  crashing
- **Done, on your machine**: full registration → email OTP verify → mobile
  OTP verify round trip against your real Atlas database, reaching the
  "you're all set" fully-verified page — done independently, without
  step-by-step guidance, which is a strong sign the flow holds up in
  practice and not just in unit tests.
- **Still pending**: clicking "Sign in with Google" itself and confirming a
  real account gets created/linked — the button now renders correctly, but
  the actual click-through hasn't been done yet.

**Pending learning topics (for later phases)**
- Real email/SMS provider integration (Resend, MSG91) once you're ready to
  go live — the code is written and ready, just untested against the real
  APIs (see `docs/EXTERNAL_SERVICES_AND_COSTS.md` for the India-specific
  DLT template requirement for SMS)
- Payment-time OTP re-verification (Phase 8 reuses this same `otpService`)
- Automated integration testing against a real or in-memory database
  (Phase 12 — deferred for the same reason as Phase 3)

### Practical task (try this yourself)

1. Follow `docs/GOOGLE_OAUTH_SETUP.md` end to end: create a free Google
   OAuth Client ID, add it to both `.env` files, and click through a real
   Google Sign-In.
2. With your backend's terminal visible, register a new account and watch
   for the `[DEV EMAIL — not actually sent]` console log — that's your real
   OTP, printed instead of emailed, in dev/test mode. Use it to verify your
   email on `/verify-account`.
3. Try requesting a new OTP twice in a row within a few seconds — read the
   cooldown error message and find the exact line of code that produced it.
4. In `backend/src/services/googleAuthDecision.js`, trace through what
   happens if you comment out the `existingByEmail.emailVerified` check in
   the `"link"` branch — then read the test that would have caught it.

### Interview / viva questions

1. Why is `crypto.randomInt` used instead of `Math.random()` for generating
   the OTP code?
2. Why does a 6-digit OTP need both hashing *and* a max-attempts lockout to
   actually be secure? What would go wrong with just one of the two?
3. Explain, in your own words, why Google Sign-In can't safely auto-link to
   an existing account just because the email address matches.
4. What's the practical difference between the `console` and `resend`
   email providers from the rest of the app's point of view? Why was it
   built this way?

### Completion checklist

- [ ] I created a free Google OAuth Client ID and successfully signed in
      with my own Google account.
- [x] I registered a new account, found the OTP in my backend's terminal
      log, and used it to verify my email.
- [ ] I can explain why requesting OTPs is tied to my own logged-in
      identity rather than accepting an email/mobile number from the
      request body.
- [ ] I understand what `active: false` means for a brand-new account and
      what has to happen before it becomes `true`.

## Phase 5 — Product research & verified catalogue

**Concepts covered**
- Why "verify a price online, store it" is not the same as "fabricate a
  price" — but also isn't the same as knowing *your* price: real retail
  listings for the exact same battery model varied by thousands of rupees
  depending on seller and date, so a single scraped number would have been
  misleading even though it came from a real source. The fix was storing a
  `referencePrice` *range* with multiple cited sources, kept completely
  separate from `sellingPrice` (what this business actually charges, which
  only the owner can set — never derived from research).
- Why `specs` is a free-form object instead of a fixed schema: an
  inverter's meaningful specs (VA rating, waveform) and a battery's
  (Ah capacity, electrolyte volume) barely overlap — forcing one rigid
  shape onto both would mean fake/empty fields on whichever category
  didn't need them.
- An **approval workflow** modeled as one field (`verificationStatus`:
  pending/verified/needs_update) plus two small service functions
  (`verifyProduct`, `markNeedsUpdate`), rather than a separate workflow
  engine — the simplest thing that actually satisfies "products need
  review before going live," reusing the same `requireRole("admin")`
  middleware Phase 3 already built instead of inventing new access control.
- A **price history audit trail**: `setSellingPrice()` pushes the *old*
  price onto `priceHistory` before overwriting it — so "what did we charge
  for this in the past" is always answerable, not just "what do we charge
  now."
- Public vs. admin routes living in the *same* router file, split by which
  middleware each route uses — `GET /` and `GET /:id` take no auth
  middleware at all (Phase 6 needs to call them from a logged-out browser),
  every other route stacks `requireAuth` then `requireRole("admin")`.

**Technologies touched**
- No new libraries this phase — this was about schema/service design and
  real-world research discipline, reusing Mongoose, Express, and the auth
  middleware Phase 3/4 already built.

**Files created**
- `backend/src/models/Product.js`
- `backend/src/services/productService.js` (+ test)
- `backend/src/controllers/productController.js`
- `backend/src/routes/productRoutes.js`
- `backend/src/scripts/productSeedData.js`, `seedProducts.js`
- `docs/PRODUCT_RESEARCH.md` (every price/spec traced to a real source)

**APIs implemented**
- `GET /api/products` (filter by `?category=`/`?brand=`, public)
- `GET /api/products/:id` (public)
- `POST /api/products`, `PATCH /api/products/:id` (admin)
- `PATCH /api/products/:id/price` (admin, records `priceHistory`)
- `POST /api/products/:id/verify`, `POST /api/products/:id/needs-update` (admin)

**Tests completed**
- 6 new automated unit tests (`node --test`), all passing — 27 total:
  `validateProductInput` (valid input, missing brand, invalid category,
  missing model/title) and `shouldRecordPriceChange` (changed vs. unchanged
  price)
- Manual (this session): backend boots cleanly with the new routes
  mounted; `GET /api/products` correctly returns `503 Database is not
  connected` without `MONGODB_URI` set — confirming every new file
  imports/parses correctly, the same check Phase 3/4 used before a live
  database was available
- **Not yet done** (needs your machine): actually running
  `node src/scripts/seedProducts.js` against your real Atlas database, and
  reviewing the 7 researched products to set a real `sellingPrice` on each

**Pending learning topics (for later phases)**
- Admin dashboard UI for reviewing/verifying/pricing products without
  hand-written API calls (Phase 9)
- Catalogue browsing, filtering, and cart state consuming
  `GET /api/products` (Phase 6, immediately next)
- Expanding the catalogue beyond this starter set (more brands/categories,
  solar panels) — same research-and-cite process, just more of it

### Practical task (try this yourself)

1. Run `cd backend && node src/scripts/seedProducts.js` and confirm it
   prints `Seed complete: 7 created, 0 updated`.
2. In MongoDB Atlas's "Browse Collections" view, open the new `products`
   collection and find the Livguard Invertuff IT1584TT entry — notice it
   has no `sellingPrice` and `verificationStatus: "pending"`, unlike the
   other six. Read why in `docs/PRODUCT_RESEARCH.md`.
3. Using your admin account's JWT (same way you tested admin-only routes
   in Phase 3), call `PATCH /api/products/:id/price` with a real selling
   price for one product, then look at its `priceHistory` array — it
   should now have one entry.
4. Run the seed script a second time — confirm it says `0 created, 7
   updated` instead of creating duplicates, and explain why (look at the
   `findOneAndUpdate` call in `seedProducts.js`).

### Interview / viva questions

1. Why does this `Product` model store a price *range* from research
   instead of a single number, and why is that different from "we don't
   know the price so we made one up"?
2. Explain the difference between `referencePrice` and `sellingPrice` in
   one sentence each, and why the code never computes one from the other.
3. Why is `specs` a free-form object instead of fixed fields like
   `inverterVA` and `batteryAh` directly on the schema?
4. What would go wrong if `updateProduct()` let a caller set `sellingPrice`
   directly, instead of requiring `setSellingPrice()`?

### Completion checklist

- [ ] I ran the seed script against my own Atlas database and saw 7
      products appear in the `products` collection.
- [ ] I can explain, in my own words, why `referencePrice` and
      `sellingPrice` are different fields that are never derived from each
      other.
- [x] I set a real selling price on at least one product via
      `PATCH /api/products/:id/price` and saw it recorded in
      `priceHistory`.
- [x] I read `docs/PRODUCT_RESEARCH.md` and understand why the Livguard
      battery has no price yet.

## Phase 6 — Browsing, comparison, wishlist & cart

**Concepts covered**
- Why a cart and a wishlist, which look similar on the surface, are built
  on completely different storage: the cart lives in `localStorage` and
  works for a logged-out visitor, because forcing a login just to "add to
  cart" is extra friction most real stores avoid — login is only required
  once money is about to be involved (checkout, Phase 8). A wishlist, by
  contrast, is *supposed* to follow you to a different device, so it has
  to live on the backend, tied to your account.
- Why cart line items store a price *snapshot* at the moment you add them,
  not a live reference to the product's current price — and why that
  snapshot still isn't trusted at checkout time: Phase 8 will re-fetch each
  product's real, current price from the backend before charging anything,
  because a number sitting in a browser's `localStorage` can be edited by
  anyone with DevTools open.
- Modeling a many-to-many relationship (users ↔ products they've
  wishlisted) as an array of ids on the `User` document, with Mongoose's
  `.populate()` turning those ids back into full product objects on read —
  the same "store a reference, not a copy" idea Phase 5's `priceHistory`
  used for a different relationship.
- Comparing an ObjectId to a plain string: `new mongoose.Types.ObjectId("...") !== "..."`
  even when they represent the same id, because one is an object and the
  other a string — `containsProduct()` converts both sides with `String()`
  before comparing, which is why that helper was worth pulling out and
  unit testing on its own.
- Restricting product comparison to a single category at a time: since an
  inverter's and a battery's `specs` share almost no keys, a comparison
  table spanning both categories would be mostly empty cells — the UI
  "locks" the category as soon as the first product is selected for
  comparison, rather than trying to show a comparison that wouldn't mean
  anything.

**Technologies touched**
- No new libraries — React Context (again, for Cart/Wishlist, same pattern
  as Phase 4's AuthContext), `localStorage`, Mongoose's `.populate()`.

**Files created**
- `backend/src/services/wishlistService.js` (+ test)
- `backend/src/controllers/wishlistController.js`, `routes/wishlistRoutes.js`
- `frontend/src/services/productApi.js`, `wishlistApi.js`
- `frontend/src/context/CartContext.jsx`, `WishlistContext.jsx`
- `frontend/src/utils/format.js` (currency formatting, spec-key labels)
- `frontend/src/components/ProductCard.jsx` (+ CSS)
- `frontend/src/pages/Products.jsx`, `ProductDetail.jsx`, `Compare.jsx`,
  `Cart.jsx`, `Wishlist.jsx` (+ their CSS)

**APIs implemented**
- `GET /api/wishlist`, `POST /api/wishlist/:productId`,
  `DELETE /api/wishlist/:productId` (all require login)
- (Phase 5's `GET /api/products`/`GET /api/products/:id` are what the new
  pages actually browse — no new product endpoints needed this phase)

**Tests completed**
- 4 new automated unit tests (`node --test`), all passing — 31 total:
  `containsProduct` against a string-id wishlist, a missing id, an
  ObjectId-like object (the string-vs-object comparison case above), and
  an empty wishlist
- Manual (this session): frontend build succeeds (57 modules); backend
  boots cleanly with the new wishlist routes mounted; Playwright-verified
  (no live database available in this session) that every error/empty
  state renders cleanly instead of crashing — the Products page's "could
  not load products" message, an empty cart, an empty compare page, and a
  "product not found" page for a bogus id — plus that the Header shows the
  new Cart link/badge and Home's updated copy
- **Not yet done** (needs your machine, with the real seeded catalogue):
  actually browsing the 7 real products, adding one to the cart, saving
  one to your wishlist while logged in, and comparing two products of the
  same category

**Pending learning topics (for later phases)**
- Checkout re-validating cart prices against the live database instead of
  trusting the browser's snapshot (Phase 8)
- Delivery pricing based on address (Phase 7, immediately next)
- Real product photography (tracked as a known gap, not faked with stock
  images — see `docs/ARCHITECTURE.md` §6d)

### Practical task (try this yourself)

1. With your backend and frontend both running and the Phase 5 seed data
   in your database, go to `/products` and filter by category, then by
   brand — confirm the list narrows correctly both times.
2. Add the Luminous Zelio+ 1100 to your cart (you already gave it a real
   price earlier), then open `/cart` — change its quantity and watch the
   subtotal update.
3. Close your browser tab entirely, reopen `/cart` — confirm your cart
   item is still there. Then explain in your own words *why* it survived
   (hint: look at `CartContext.jsx`'s `useEffect`).
4. Log in, open a product's page, click the heart icon to save it to your
   wishlist, then open `/wishlist` — confirm it's there. Log out and back
   in again — confirm it's *still* there (this is the part a cart alone
   couldn't do).
5. On `/products`, tick "Compare" on two inverters, click "Compare
   selected", and look at the table. Then try ticking a battery while an
   inverter is already selected — notice the checkbox is disabled, and
   find the line of code in `Products.jsx` that disables it.

### Interview / viva questions

1. Why does the cart work without logging in, while the wishlist requires
   it? What's the actual difference in what each one is *for*?
2. A cart line item stores `sellingPrice` as a snapshot at the moment it's
   added. Why is that snapshot not good enough to actually charge a
   customer at checkout?
3. `containsProduct(wishlist, productId)` converts both sides to a string
   before comparing. What would go wrong if it just used `wishlist.includes(productId)`
   instead?
4. Why can't the compare page meaningfully show an inverter and a battery
   side by side in the same table?

### Completion checklist

- [ ] I can explain why the cart doesn't require login but the wishlist
      does.
- [ ] I added a product to my cart, closed and reopened my browser, and
      confirmed it was still there.
- [ ] I saved a product to my wishlist while logged in, logged out, logged
      back in, and confirmed it was still saved.
- [ ] I compared two products of the same category and understand why
      comparing across categories isn't offered.

## Phase 7 — Address management & delivery pricing

**Concepts covered**
- **Geocoding**: turning a human-readable address ("532, Sarda Cir, ...
  422001") into a precise latitude/longitude — this is what actually makes
  a distance calculation possible at all; two text addresses can't be
  compared directly, but two coordinate pairs can.
- **Provider abstraction for an external service that costs money**: you
  were asked up front whether to use free OpenStreetMap geocoding + a
  straight-line distance estimate, or real Google Maps driving distance —
  and partway through actually setting up Google Cloud billing, changed
  your mind and asked for the free option instead. Because `mapsService.js`
  was already designed as a swappable provider (same pattern as Phase 4's
  `EMAIL_PROVIDER`/`SMS_PROVIDER`), switching the default to `osm` meant
  adding one new provider file — nothing in `addressService.js` or
  `deliveryService.js` had to change at all. That's the actual payoff of
  this pattern: a decision made mid-project doesn't require a rewrite.
- **The haversine formula**: the standard way to calculate straight-line
  distance between two points on a sphere (Earth), given their latitude/
  longitude. It has no idea about roads, rivers, or one-way streets — which
  is why `osmProvider.js` multiplies the result by a `ROAD_DISTANCE_FACTOR`
  (a rough correction, not a precise one) to approximate real road distance.
- Why the address's *text* and its *coordinates* are both stored, and why
  re-geocoding only happens when the text fields actually change (not on
  every save) — `updateAddress()` compares old vs. new text first and skips
  the geocoding call entirely if nothing address-relevant changed.
- Why driving distance is calculated **live, on each estimate request**,
  instead of once and cached on the address: the *distance* between two
  fixed points never changes, but the owner's per-km rate might — caching
  the final fee would mean an old rate silently sticking around.
- Keeping the pricing *formula* (a small pure function) completely separate
  from the pricing *numbers* (env-var placeholders) and from the *distance
  lookup* (a real external API call) — three concerns that could easily
  have been tangled into one function, but are each independently testable
  and independently changeable this way.
- Respecting a free public service's usage policy (OpenStreetMap's
  Nominatim asks for a descriptive `User-Agent` header and no heavy/bulk
  use) rather than treating "free" as "no rules."
- **A real failure, found by actually testing with a real address, not
  invented for the sake of a lesson**: your own address ("Dhruv Nagar,
  Gangapur Shivar, Nashik...") failed to geocode on the first try. Debugging
  it for real (not guessing) showed free-text geocoders can choke on a
  long address built around a locality name they don't recognize, even
  though a *shorter* version of the exact same address resolves fine.
  Rather than simply rejecting a perfectly real address, `osmProvider.js`
  now retries with progressively shorter versions of it — and is honest
  that a fallback match is less precise (`locationPrecision: "approximate"`
  on the `Address` model, shown on `/addresses`) rather than pretending a
  city-level guess is as exact as a street-level one.

**Technologies touched**
- OpenStreetMap's Nominatim API (free geocoding, no key) — the default.
- Google Geocoding API + Google Routes API (`computeRoutes`) — available as
  an opt-in upgrade, not used by default.

**Files created**
- `backend/src/models/Address.js`
- `backend/src/services/mapsService.js` — thin dispatcher, picks a provider
  by `MAPS_PROVIDER`
- `backend/src/services/maps/mapsErrors.js`, `osmProvider.js` (+ test),
  `googleProvider.js`
- `backend/src/services/addressService.js` (+ test), `deliveryService.js` (+ test)
- `backend/src/controllers/addressController.js`, `deliveryController.js`
- `backend/src/routes/addressRoutes.js`, `deliveryRoutes.js`
- `backend/src/scripts/geocodeShopAddress.js`
- `frontend/src/services/addressApi.js`, `deliveryApi.js`
- `frontend/src/pages/Addresses.jsx` (+ CSS)
- `frontend/src/components/DeliveryEstimate.jsx` (+ CSS) — embedded in `/cart`
- `docs/GOOGLE_MAPS_SETUP.md` (now documents the *optional* upgrade path)

**APIs implemented**
- `GET/POST /api/addresses`, `PATCH/DELETE /api/addresses/:id`,
  `POST /api/addresses/:id/set-default` (all require login)
- `POST /api/delivery/estimate` (requires login)

**Tests completed**
- 12 new automated unit tests (`node --test`), all passing — 43 total:
  `isValidPincode`/`validateAddressInput` (valid address, missing line1,
  invalid PIN), `calculateDeliveryFee` (within free radius, beyond free
  radius, beyond max service radius, exactly at the max radius), and
  `haversineDistanceKm` (same point → 0, a known real-world distance falls
  in a plausible range)
- Manual (this session): frontend build succeeds; backend boots with the
  new routes mounted; Playwright-verified `/addresses` redirects a
  logged-out visitor to `/login`, and the cart's delivery-estimate panel
  shows the right prompts ("log in" when logged out) with no database
  configured
- **Not yet done, and can't be done from this session**: the actual
  Nominatim network call — this sandboxed session's own network doesn't
  allow that host, the same kind of restriction that blocked testing a
  real in-memory MongoDB back in Phase 6. This needs your machine, which
  has no such restriction.

**Pending learning topics (for later phases)**
- Using the delivery estimate at actual checkout time (Phase 8) — the fee
  shown here is informational; Phase 8 will need to lock it in as part of
  an order
- Making delivery pricing admin-editable instead of env-var placeholders
  (Phase 9)

### Practical task (try this yourself)

1. Log in, go to `/addresses`, and add your own real address. If it's
   typed correctly, it should save without error — that "no error" is the
   Nominatim geocoding step quietly succeeding in the background.
2. Edit that same address but only change its label (not the street/city/
   PIN) — then check your backend's terminal log. You should *not* see a
   new geocoding call, because `addressService.js` only re-geocodes when
   the address text itself changes.
3. Go to `/cart` with something in it, pick your address, and click
   "Estimate delivery". Compare the distance it shows to what an online
   map says driving from the shop's address to yours — it'll be a bit
   different (this is a straight-line estimate, not a real route), but in
   the right ballpark.
4. Temporarily edit `DELIVERY_MAX_SERVICE_KM` in `.env` to something small
   like `1`, restart the backend, and estimate delivery to your address
   again — you should now see the "outside our delivery area" message
   instead of a fee. Put the value back afterward.
5. Open `backend/src/services/maps/osmProvider.js` and find where
   `ROAD_DISTANCE_FACTOR` is used — try changing it in `.env` to `1.0` (no
   correction at all) and compare the distance shown before and after.

### Interview / viva questions

1. What problem does geocoding solve that makes a distance calculation
   possible at all?
2. The `osm` provider's distance is a straight line times a correction
   factor, not a real route. What real-world situation would make this
   estimate badly wrong?
3. `mapsService.js` exposes the exact same two functions regardless of
   which provider is active. Why does that matter for the rest of the app?
4. Why does `updateAddress()` only re-geocode when the address text
   changes, not on every save?
5. The delivery fee formula lives in a small pure function
   (`calculateDeliveryFee`) completely separate from the code that fetches
   the distance. Why is that split useful, beyond just "cleaner code"?

### Completion checklist

- [ ] I saved a real address and it geocoded successfully with no errors.
- [ ] I got a delivery estimate for my own address and it was in a
      plausible range.
- [ ] I understand why a far-away address shows "outside our delivery
      area" instead of just a very large fee.
- [ ] I understand why the straight-line estimate can differ from a real
      driving distance, and in which situations the gap would be bigger.

## Phase 8 — Checkout, payment-time OTP, UPI/COD

**Concepts covered**
- **Never trust a client for anything that touches money.** The cart only
  ever sends `{productId, quantity}` — `orderService.createOrder()` looks up
  each product's *current* price in the database itself and builds the
  order from that. Editing the cart's data in your browser's dev tools to
  claim a lower price does literally nothing; the real price always wins.
  This is the payoff of a rule that's been stated since Phase 6 ("the cart's
  stored price is just a snapshot for display") actually being enforced at
  the one place where it matters.
- **Payment-time OTP re-verification, done right**: the master prompt's
  requirement is a *fresh* code immediately before an order, regardless of
  how long the user has been logged in. Rather than building new OTP
  infrastructure, Phase 4's generic `otpService` (identifier + channel +
  purpose) just got one new purpose value — `"checkout_payment"` — proof
  that designing it generically back then, instead of hardcoding it to
  registration, was worth it. The code is checked *inside* `createOrder()`,
  right before the order is written, not at an earlier "mark verified" step
  — a flag set a few minutes ago and trusted later would defeat the point.
- **Why a payment needs a cryptographic proof, not just a browser's word for
  it.** After a Razorpay payment, the frontend gets a `handler` callback
  saying "it succeeded" — but a callback is just JavaScript running in the
  user's own browser, which anyone could fake by calling it directly from
  the console. What actually proves money moved is the **signature**
  Razorpay sends alongside it: an HMAC-SHA256 hash of the order id and
  payment id, signed with a secret key only Razorpay and your own backend
  hold. `razorpayService.verifyPaymentSignature()` recomputes that hash
  itself and compares it — only a match (which an attacker can't produce
  without the secret) marks the order "paid." This is a pure function (no
  network call), so it's unit-tested directly with known good, tampered, and
  swapped-payment-id signature pairs.
- **HMAC (keyed-hash message authentication code)**, at a practical level:
  a hash that also depends on a secret key, so two different parties who
  both hold the key can each independently compute the same value and
  compare — exactly how Razorpay and this backend "agree" a payment is
  genuine without either having to trust the other's say-so.
- **Snapshotting data at the moment of a transaction**, not referencing it
  live: `Order.items` copies each product's title/brand/price, and
  `Order.address` copies the address's fields, *at order time*. If the
  product's price changes next month, or the address is edited or deleted,
  this order must still show exactly what the customer actually ordered and
  paid, and where it was actually sent — the same principle as Phase 5's
  `priceHistory`, applied to a different model.
- **Test mode vs. live mode** for a payment gateway: Razorpay (like most
  payment providers) gives you a fully working sandbox — real Checkout UI,
  real signature verification, zero real money — with no business
  verification required at all. Going live later (accepting real customer
  money) is a separate, slower approval step. This is why Phase 8 could be
  built and genuinely tested without the business's KYC/bank setup existing
  yet.
- Why the delivery fee is recomputed again at order time (via Phase 7's
  `deliveryService`) instead of trusting whatever the checkout page already
  displayed — the same "never trust a stale client-side number for money"
  principle as the item prices, just applied to the other number that
  determines the total.

**Technologies touched**
- Razorpay (test mode): Node SDK for order creation, hosted Checkout widget
  (`checkout.razorpay.com/v1/checkout.js` — loaded dynamically, no npm
  package exists for the browser side) for the actual payment UI, and the
  signature-verification pattern Razorpay's own docs recommend.
- Node's built-in `crypto` module (`crypto.createHmac`, `crypto.timingSafeEqual`)
  for the signature check — no extra dependency needed for that part.

**Files created**
- `backend/src/models/Order.js`
- `backend/src/services/razorpayService.js` (+ test) — order creation,
  pure signature verification
- `backend/src/services/orderService.js` (+ test) — pure
  `computeOrderTotals()`, plus `createOrder`/`verifyPayment`/`retryPayment`/
  `listOrders`/`getOrder`
- `backend/src/controllers/checkoutController.js`, `orderController.js`
- `backend/src/routes/checkoutRoutes.js`, `orderRoutes.js`
- `frontend/src/services/checkoutApi.js`, `orderApi.js`
- `frontend/src/utils/loadRazorpay.js` — dynamically loads Razorpay's widget
  script once and caches the promise
- `frontend/src/pages/Checkout.jsx` (+ CSS), `OrderDetail.jsx` (+ CSS),
  `Orders.jsx` (+ CSS)
- `docs/RAZORPAY_SETUP.md`

**APIs implemented**
- `POST /api/checkout/otp/request` (requires login + a verified mobile)
- `POST /api/orders` (creates an order; for UPI, also creates a Razorpay
  order and returns what the frontend needs to open the widget)
- `POST /api/orders/:id/verify-payment` (checks the Razorpay signature,
  marks the order paid or failed)
- `POST /api/orders/:id/retry-payment` (reopens payment for a pending UPI
  order)
- `GET /api/orders`, `GET /api/orders/:id` (order history + detail)

**Tests completed**
- 7 new automated unit tests (`node --test`), all passing — 50 total:
  `verifyPaymentSignature` (accepts a correctly signed payment, rejects a
  tampered signature, rejects a payment id swapped for another order's,
  rejects a missing signature) and `computeOrderTotals` (sums item lines
  plus delivery fee, a single item with no delivery fee, rounds to the
  nearest paisa)
- Manual (this session): frontend build succeeds; backend boots with the
  new routes mounted; Playwright-verified `/checkout` and `/orders` redirect
  a logged-out visitor to `/login`, and `/cart` shows the new "Proceed to
  Checkout" button, all with no database configured
- **Not yet done, and can't be done from this session**: an actual Razorpay
  test payment, and placing a real order end to end — this needs your own
  free Razorpay test account (`docs/RAZORPAY_SETUP.md`), the same kind of
  external-account step as Atlas, Google Sign-In, and (optionally) Google
  Maps before it.

**Pending learning topics (for later phases)**
- Razorpay webhooks, once the backend is deployed somewhere with a public
  URL (Phase 13) — closes the gap where a browser closes right after a
  successful payment but before the redirect-based verification above runs
- Richer order lifecycle (shipped, out for delivery, delivered) — Phase 9's
  admin dashboard and Phase 10's delivery dashboard

### Practical task (try this yourself)

1. Follow `docs/RAZORPAY_SETUP.md` to get free test API keys (a few minutes,
   no KYC) and add them to `backend/.env`.
2. Add something to your cart, go to `/checkout`, pick an address, and place
   an order with **Cash on Delivery** — this doesn't need Razorpay at all,
   so it should work immediately. Confirm the order appears on `/orders`.
3. Place a second order choosing **Pay by UPI** instead. When Razorpay's
   widget opens, use the UPI ID `success@razorpay` to simulate a successful
   payment, and confirm the order shows "Paid".
4. Place a third order with UPI again, but this time use `failure@razorpay`
   — confirm the order shows "Payment failed", then use the **Complete
   payment** button on that order's page and pay with `success@razorpay`
   this time.
5. Open `backend/src/services/orderService.js` and find where it calls
   `verifyOtp`. Try placing an order with an obviously wrong 6-digit code —
   confirm the order is rejected and nothing was charged.

### Interview / viva questions

1. Why does the backend re-fetch each product's price from the database
   during checkout instead of trusting the price the cart already shows?
2. What does Razorpay's payment signature actually prove, and why isn't the
   frontend's "payment succeeded" callback enough on its own?
3. Why is the checkout OTP checked *inside* the order-creation function,
   right before the order is saved, rather than as an earlier separate
   "verify" step whose result is just trusted later?
4. What's the difference between Razorpay's test mode and live mode, and
   why did that distinction matter for being able to build and test this
   phase at all?
5. Why does an `Order` document copy each item's title/brand/price and the
   whole address onto itself, instead of just storing a reference to the
   `Product` and `Address` documents?

### Completion checklist

- [ ] I placed a real order with Cash on Delivery and saw it on `/orders`.
- [ ] I placed a real order with UPI, paid with Razorpay's test success UPI
      ID, and saw the order marked "Paid".
- [ ] I tried Razorpay's test failure UPI ID and saw the order marked
      "Payment failed," then successfully retried payment on it.
- [ ] I understand why editing the cart's data in my browser can't change
      what I'm actually charged.
- [ ] I understand, in my own words, what a payment signature proves that a
      success callback alone doesn't.

## Phase 9 — Admin dashboard

**Concepts covered**
- **Access control built early pays off later.** `requireRole("admin")` and
  a `role` claim on the JWT have existed since Phase 3/4, and Phase 5's
  product-catalogue write endpoints were admin-gated from day one — "there's
  no UI yet" was always a frontend gap, never a security one. Phase 9 is
  mostly *using* access control that was already real, not building it.
- **The bootstrap problem**: an admin dashboard needs an admin account to
  log into it, but there's no dashboard yet to create one — a circular
  requirement. The fix isn't more code, it's accepting that the very first
  privileged account has to be created a different way: a script run
  directly against the database (`promoteToAdmin.js`), the same category of
  "one-time setup step" as seeding the product catalogue.
- **Owner-reported inventory vs. system-tracked inventory.** A fully
  "correct" stock system would decrement on every order and handle
  concurrent purchases racing for the last unit — real complexity, for a
  shop that *also* sells the same physical stock in person, where the
  website could never know about an in-store sale anyway. The simpler,
  honest design: stock is a number the owner sets from what's actually on
  the shelf, and the website just respects it (rejecting orders below it,
  once tracked at all — `null` means "don't track this one").
- **Why `null` as a default matters for not breaking existing data.** Every
  product seeded before this phase has no `stockQuantity` in the database at
  all. If the field's default had been `0` instead of `null`, every one of
  those products would have instantly become "out of stock" the moment this
  phase shipped — a real, easy-to-miss way new code can silently break old
  data. `null` reads as "not tracked, always available," matching exactly
  what was already true before the field existed.
- **A singleton document**, for `BusinessSettings`: a model where there is
  deliberately only ever one row, found with `findOne()` rather than an id
  — appropriate when something is a single global configuration (delivery
  pricing) rather than a collection of many things (products, orders).
- **Moving config from env vars to a database row, without resetting it.**
  `DELIVERY_BASE_FEE` and friends existed as env vars since Phase 7 as
  explicit placeholders ("real pricing goes in Phase 9"). The migration
  reads whatever those env vars already held *the first time* the new
  settings document is created, rather than hardcoding fresh defaults — so
  turning on the new system doesn't quietly discard a value the owner may
  already have tuned.
- **A caught bug worth noticing**: changing `getDeliverySettings()` from a
  synchronous env-var read to an `async` database read, but forgetting to
  `await` it at its one call site, would have silently broken every
  delivery estimate (the code would receive a pending `Promise` instead of
  real numbers, and still "work" without throwing — just compute nonsense).
  This is exactly the kind of mistake automated tests don't always catch
  (the existing tests only exercised the *pure* fee-calculation function
  with a hand-built settings object) — caught here by reading the changed
  function's one caller carefully, which is why "change a function's
  signature, then grep every call site" is a real habit, not busywork.
- **An audit log is append-only and side-effect-only.** `recordAuditLog()`
  is called *after* the real action already succeeded, and its own errors
  are swallowed rather than thrown — a failure to log a price change should
  never be the reason the price change itself gets rolled back or blocked.
- **Not every admin action needs the same shape of "what changed."** A price
  change is naturally `{from, to}`; a settings change is naturally
  `{before, after}` objects; a verification is just a note. Rather than
  forcing one rigid schema that would need fake fields for whichever kind
  of action doesn't use them, `AuditLog.details` is deliberately an
  untyped/free-form field — each call site decides what's meaningful to
  record for *that* action.
- **Client-side route guards are UX, not security.** `AdminLayout` hides the
  dashboard nav from non-admins so they don't even see something they can't
  use — but if that check were buggy, removed, or bypassed entirely, no new
  door would actually open, because every endpoint behind it independently
  re-checks `requireRole("admin")` on the server. The frontend check is a
  convenience layered on top of real access control, never a substitute
  for it.

**Technologies touched**
- MongoDB aggregation pipelines (`Order.aggregate([{ $group: ... }])`) —
  used in `customerService.listCustomers()` to compute each customer's
  order count and total spend without keeping a manually-updated running
  total on the `User` document (which could drift out of sync).

**Files created**
- `backend/src/scripts/promoteToAdmin.js`
- `backend/src/models/BusinessSettings.js`, `AuditLog.js`
- `backend/src/services/businessSettingsService.js` (+ test),
  `auditLogService.js`, `customerService.js`
- `backend/src/controllers/adminController.js`
- `backend/src/routes/adminRoutes.js`
- `frontend/src/services/adminApi.js`
- `frontend/src/pages/admin/AdminLayout.jsx` (+ `Admin.css`),
  `AdminProducts.jsx`, `AdminOrders.jsx`, `AdminCustomers.jsx`,
  `AdminSettings.jsx`, `AdminAuditLog.jsx`

**Files changed**
- `backend/src/models/Product.js` — added `stockQuantity`
- `backend/src/models/Order.js` — expanded `orderStatus` enum
- `backend/src/services/orderService.js` (+ test) — pure `hasEnoughStock()`,
  stock check in `buildOrderItems()`, admin `listAllOrders`/
  `getOrderForAdmin`/`updateOrderStatus`
- `backend/src/services/deliveryService.js` — `getDeliverySettings()` now
  reads `BusinessSettings` instead of env vars (and is now `async`)
- `backend/src/controllers/productController.js`, `orderController.js` —
  admin listing handlers, audit-log calls wired into every mutation
- `backend/src/routes/productRoutes.js`, `orderRoutes.js` — new admin routes
- `frontend/src/App.jsx`, `components/Header.jsx` — `/admin/*` routes,
  admin-only nav link

**APIs implemented**
- `GET /api/products/admin` (sees inactive/unverified products too)
- `GET /api/orders/admin`, `GET /api/orders/admin/:id`,
  `PATCH /api/orders/admin/:id/status`
- `GET /api/admin/customers`
- `GET /api/admin/settings`, `PATCH /api/admin/settings`
- `GET /api/admin/audit-log`

**Tests completed**
- 8 new automated unit tests (`node --test`), all passing — 58 total:
  `validateSettingsUpdate` (5 cases) and `hasEnoughStock` (3 cases)
- Manual (this session): backend boots cleanly with all new routes
  mounted; each new admin route correctly returns "Database is not
  connected" (not a crash) with no database configured; frontend builds;
  Playwright-verified `/admin` redirects a logged-out visitor to `/login`
  with no console errors
- **Live-tested on your machine**: promoted a real account to admin,
  confirmed every tab (Products, Orders, Customers, Settings, Audit log)
  loads against the real Atlas database; changed an order's status and
  confirmed it survived a page refresh, with the change correctly appearing
  in the audit log under your admin account; edited delivery pricing and
  confirmed the new numbers are stored; set a product's stock to 0 and
  confirmed checkout genuinely refuses to order it

**Pending learning topics (for later phases)**
- A real delivery-person login and dashboard (Phase 10) — right now the
  admin dashboard can move an order to "out for delivery," but there's no
  separate account for the person actually doing the delivering
- Whether stock ever needs to become system-tracked (automatic decrement,
  handling concurrent orders for the last unit) if the business ever stops
  selling the same stock in person — not needed today, worth re-asking later

### Practical task (try this yourself)

1. Register (or use your existing) account on the live site, then run
   `cd backend && node src/scripts/promoteToAdmin.js your@email.com` to make
   it an admin. Log out and back in (a fresh token is needed to pick up the
   new role).
2. Open `/admin` — you should now see the dashboard instead of the
   "administrators only" message.
3. On the **Products** tab, set a stock quantity of `0` on any one product,
   then try adding it to your cart and checking out — confirm the order is
   rejected with a clear message, instead of silently succeeding.
4. On the **Settings** tab, change the base delivery fee, save, then go
   check a delivery estimate on `/cart` — confirm the new fee is used
   immediately (no server restart needed, because it's a database read now,
   not an env var).
5. On the **Audit log** tab, confirm both of the actions above (the stock
   change and the settings change) show up, with your admin account as the
   actor.

### Interview / viva questions

1. Why does `stockQuantity` default to `null` instead of `0`, and what
   would have broken if it defaulted to `0` instead?
2. What problem does `promoteToAdmin.js` solve that an "invite another
   admin" button inside the dashboard itself couldn't?
3. Why is the admin dashboard's `user.role === "admin"` check in
   `AdminLayout` not actually what keeps a non-admin from using these
   features?
4. Why is `AuditLog.details` a free-form object instead of a fixed set of
   fields shared by every logged action?
5. What's the difference between a model like `Order` (many documents) and
   one like `BusinessSettings` (a singleton, found with `findOne()` rather
   than an id) — and why does that distinction matter for how each is read?

### Completion checklist
- [x] I promoted my own account to admin and confirmed `/admin` works.
- [x] I set a product's stock to 0 and confirmed checkout correctly refuses
      to order it.
- [x] I changed a delivery-pricing setting and confirmed it took effect.
- [x] I can see my own actions appear in the audit log.
- [ ] I understand why stock isn't automatically reduced when an order is
      placed, and why that's a deliberate choice for this business, not an
      oversight.

## Phase 10 — Delivery-person dashboard & installation

**Concepts covered**
- **A narrower trust boundary than admin, enforced in code, not just UI.**
  Admin's `updateOrderStatus()` trusts the one business owner with any
  value. Delivery staff aren't the owner, so every change they make goes
  through `validateDeliveryUpdate()` — a small, pure, unit-tested function
  that returns `{valid, reason}` rather than throwing, so the controller
  decides what HTTP status to send. It allows only `out_for_delivery`/
  `delivered` (never `cancelled`/`placed`/`confirmed` — those are an
  admin's calls), and only lets `paymentStatus` move to `"paid"`, and only
  on a `paymentMethod: "cod"` order (a UPI order's paid/unpaid state comes
  solely from Razorpay's own signature check in Phase 8 — delivery staff
  collecting cash has nothing to do with that).
- **Ownership checked at the query, not after fetching.** `Order.findOne({
  _id: orderId, assignedTo: userId })` means a delivery account's request
  for an order that isn't theirs returns "not found" — the same document
  never even loads into memory for them to accidentally act on. Compare
  this to Phase 6's cart logic, which uses the exact same shape of check
  (`{ _id, user: userId }`) for a completely different reason (a customer
  can only touch their own cart) — one general pattern, two different
  uses.
- **Why newly admin-created accounts can skip OTP, when customer
  registration (Phase 4) can't.** OTP exists to prove a stranger actually
  owns the email/phone they're registering with — nobody else can vouch
  for them. A delivery-staff account is different: an admin is creating it
  *for* someone they already know and have hired, which is itself the
  proof of identity. Skipping OTP here isn't a shortcut around security;
  it's recognizing that the thing OTP exists to establish is already
  established a different way.
- **Deliberately narrowing what a new endpoint can create, even though the
  caller is trusted.** The staff-creation endpoint always sets
  `role: "delivery"`, with no path to request `"admin"` instead, even
  though only an admin can call it at all. The reasoning: if a compromised
  admin account could mint more admin accounts through a normal API call,
  the damage one breach can do grows a lot. Keeping "create another admin"
  restricted to the same deliberate, out-of-band script as the very first
  one (`promoteToAdmin.js`) means that door stays narrow no matter what an
  attacker can get a web form to do.
- **A real backward-compatibility bug, same family as Phase 9's
  `stockQuantity` but a different mechanism.** Phase 9 taught "a schema
  default doesn't retroactively appear in already-stored documents." This
  phase added a sharper version of that lesson: even when a schema
  *default* is correctly configured, `.lean()` queries skip default-filling
  entirely, because `.lean()` means "give me the raw stored data, skip
  building a full Mongoose document" — and default-filling is something
  Mongoose only does while building a full document. Every order placed
  before this phase has no `installation` key stored at all, so the
  `.lean()`-based admin and delivery order lists would have returned
  `installation: undefined` for every one of them, crashing the frontend
  the moment it tried to read `order.installation.status`. The fix is a
  small helper (`withInstallationDefault()`) applied after the `.lean()`
  query — the lesson that generalizes: "does this schema default actually
  apply to the *query I'm using*?" is a question worth asking every time a
  new field is added to a model with existing data, not just the first
  time.
- **Optional, not automatic, installation scheduling.** Some orders (a
  battery or small part swap) need no installer visit at all, so
  `installation.status` starts as `"not_scheduled"` rather than assuming
  every order needs one. Scheduling one is an admin decision (they know
  which orders need a visit); marking it `"completed"` is something the
  delivery person reports back from the field — two different roles, two
  different entry points into the same field (`scheduleInstallation()` vs.
  `completeInstallationAsDelivery()`), both ending at the same shared
  internal helper (`finishInstallation()`) so the actual state transition
  is written once.

**Technologies touched**
- Nothing new at the infrastructure level this phase — it's almost
  entirely new application logic (validators, ownership-scoped queries,
  role-scoped endpoints) built on the same Express/Mongoose/React stack as
  every earlier phase. The one genuinely new wrinkle was the `.lean()`
  defaults gap above.

**Files created**
- `backend/src/services/staffService.js`
- `frontend/src/services/deliveryStaffApi.js`
- `frontend/src/pages/delivery/DeliveryDashboard.jsx` (+ `Delivery.css`)
- `frontend/src/pages/admin/AdminStaff.jsx`

**Files changed**
- `backend/src/models/Order.js` — added `assignedTo`, `installation`
- `backend/src/services/orderService.js` (+ test) — `assignOrder()`,
  `scheduleInstallation()`, `completeInstallation()`,
  `completeInstallationAsDelivery()`, pure `validateDeliveryUpdate()`,
  `listOrdersForDelivery()`, `updateDeliveryOrderStatus()`,
  `withInstallationDefault()` backward-compatibility helper
- `backend/src/controllers/adminController.js`, `orderController.js` —
  staff + assign/installation/delivery handlers, audit-log calls
- `backend/src/routes/adminRoutes.js`, `orderRoutes.js` — new routes
- `frontend/src/services/adminApi.js` — staff/assign/installation requests
- `frontend/src/pages/admin/AdminLayout.jsx`, `AdminOrders.jsx`,
  `Admin.css` — Staff tab, assign-to/installation controls, shared badge
  colors for installation statuses
- `frontend/src/App.jsx`, `components/Header.jsx` — `/delivery` route,
  delivery-only nav link

**APIs implemented**
- `GET /api/admin/staff`, `POST /api/admin/staff`
- `PATCH /api/orders/admin/:id/assign`
- `PATCH /api/orders/admin/:id/installation`,
  `POST /api/orders/admin/:id/installation/complete`
- `GET /api/orders/delivery`, `PATCH /api/orders/delivery/:id/status`,
  `POST /api/orders/delivery/:id/installation/complete`

**Tests completed**
- 5 new automated unit tests (`node --test`), all passing — 63 total:
  `validateDeliveryUpdate` (allowed/rejected order statuses, COD-only
  payment confirmation, UPI orders rejected)
- Manual (this session): backend boots cleanly with all new routes
  mounted; each new route correctly returns "Database is not connected"
  (not a crash) with no database configured; frontend builds;
  Playwright-verified both `/delivery` and `/admin/staff` redirect a
  logged-out visitor to `/login` with no console errors
- **Live-tested on your machine**: created two delivery-staff accounts,
  assigned orders to each, confirmed each account's dashboard only shows
  its own order; ran a full order through out-for-delivery → delivered
  (confirmed the admin side reflects it); scheduled an installation as
  admin and completed it as delivery; collected a COD payment from the
  delivery dashboard; confirmed every delivery action shows up in the
  audit log under the correct staff member's name. Caught two small bugs
  during this test and fixed both: a status label rendering as
  "Out For_delivery" (`String.replace` only replaces the first match —
  needed a global regex), and the audit log's column header still saying
  "Admin" after delivery-staff actions started appearing in it too

**Pending learning topics (for later phases)**
- Notifications (Phase 11) — right now nobody is told automatically when
  an order is assigned to them, or when it's delivered; that's the next
  phase's job
- Whether delivery staff will ever need to see a map/route of their day's
  stops, if the number of daily deliveries grows enough to make a flat
  list impractical — not needed today, worth re-asking later

### Practical task (try this yourself)

1. Pull the latest code, then open `/admin/staff` and create a delivery
   staff account (pick a password you'll actually hand to that person).
2. On `/admin/orders`, use the new "Assigned to" dropdown on one order to
   assign it to that staff account.
3. Log out, log back in as the delivery account (or use a private/incognito
   window so you don't lose your admin session) — you should land on
   `/delivery` via the "My deliveries" nav link and see exactly that one
   order.
4. From `/delivery`, mark it "out for delivery," then "delivered." Go back
   to `/admin/orders` as the admin and confirm the status change is
   visible there too — it's the same order, just two different accounts
   touching it through two different sets of rules.
5. Back on `/admin/orders`, schedule an installation for some order (pick
   any date/time), then as the delivery account on `/delivery`, confirm you
   can mark it "installation completed" — but try assigning yourself a
   *different* order's installation date from the delivery account first,
   and notice there's no control for that there at all (only admin can
   schedule; delivery can only complete).

### Interview / viva questions

1. Why does `updateDeliveryOrderStatus()` run every change through
   `validateDeliveryUpdate()`, when `updateOrderStatus()` (the admin
   version) doesn't restrict its input at all?
2. What's the difference between checking "is this order assigned to me?"
   *after* fetching it by id, versus including `assignedTo: userId` in the
   database query itself — and why does the second one matter for a
   delivery account that tries to request an order that isn't theirs?
3. Why can a newly admin-created delivery-staff account log in
   immediately, with no OTP step, when a customer who self-registers
   can't?
4. The staff-creation endpoint is only reachable by an admin already. Why
   does it still refuse to ever create another admin account, instead of
   trusting the calling admin's judgment?
5. What's the difference between a schema *default* existing on a model,
   and that default actually appearing on data read back with `.lean()` —
   and why did that difference matter for orders placed before this phase?

### Completion checklist
- [x] I created a delivery-staff account from `/admin/staff` and gave them
      their login details.
- [x] I assigned an order to that account from `/admin/orders` and
      confirmed it showed up on their `/delivery` dashboard.
- [x] I updated an order's status from the delivery dashboard and confirmed
      it's reflected on the admin side too.
- [x] I scheduled an installation as admin and completed it as the
      delivery account.
- [ ] I understand why delivery staff can only move an order to
      "out for delivery" or "delivered," never back to "placed" or to
      "cancelled."

## Phase 11 — Notifications & future integration architecture

**Concepts covered**
- **An event layer is a second abstraction on top of a channel
  abstraction, not a replacement for one.** Phase 4 already solved "how do
  we send an email/SMS without caring which vendor" — `sendEmail()`/
  `sendSms()` in `notificationService.js` hide Resend/MSG91/console behind
  one shape. Phase 11's question is different: "*when* does something get
  sent, and *what does it say*?" That's `events.js` (pure message-building)
  and `notifyEvents.js` (deciding when to call it) — two new, small files
  that sit on top of the existing channel layer rather than growing it.
  This is what "no vendor lock-in" in the roadmap actually means in code:
  the one part that's genuinely tied to a vendor (an HTTP call shaped
  exactly how Resend or MSG91 wants it) stays isolated in the provider
  files from Phase 4; everything added this phase is vendor-agnostic and
  wouldn't change at all if the business switched from Resend to another
  email API tomorrow.
- **Splitting "what does the message say" (pure) from "actually send it"
  (I/O) is the same split this project has used since Phase 7.** Every
  function in `events.js` takes plain data and returns plain strings — no
  `await`, no database call, no live Mongoose document with its own
  methods. That's deliberate: it's what makes 8 new tests possible with
  zero mocking of email/SMS providers. Compare to `calculateDeliveryFee()`
  (Phase 7, pure, tested) vs. `estimateDeliveryForAddress()` (Phase 7,
  I/O-heavy, verified live) — the exact same reasoning, applied to a
  different kind of "the output is a pure function of the input."
- **A notification is a side effect, the same category of thing as the
  audit log.** `dispatch()` in `notifyEvents.js` runs *after* the real
  state change (an order was already created/updated, a staff account was
  already made) and never throws — each channel (email, SMS) is tried and
  its own failure caught independently, so one down provider doesn't also
  silently skip the other channel. The underlying principle, restated from
  Phase 9's audit log: a side effect recording or announcing that
  something happened must never become a *precondition* for that thing
  having happened.
- **Choosing a short list of events on purpose, not every possible one.**
  It would have been easy to wire up a notification for literally every
  state change this app can make (payment pending, payment failed, order
  cancelled, stock running low...). The phase deliberately didn't: a
  customer hears about an order being *confirmed* (once, whichever payment
  method got it there), *out for delivery*, *delivered*, and *installation
  scheduled* — four events chosen because they're the ones a customer
  actually wants to know about without being asked to check a dashboard.
  More can be added later (see pending topics) once it's clear they're
  actually wanted, rather than guessing up front and producing noise.
- **Why a UPI order's "confirmed" notification waits for payment, but a
  COD order's doesn't.** A COD order is real the instant it's placed —
  there's no later step that could still make it not happen. A UPI order
  genuinely isn't settled yet at creation time (the customer might close
  the payment widget, the payment might fail) — notifying "confirmed" at
  that point would be a lie if the payment then failed. The same event
  (`notifyOrderConfirmed`) is called from two different places
  (`createOrder` for COD, `verifyPayment` for UPI) precisely so each fires
  at the moment that's actually true for that payment method.
- **Extending trust that already exists, not creating new trust.** Emailing
  a brand-new delivery-staff member their own password automatically might
  sound like a new security decision, but it isn't one: the admin who
  creates that account already typed that exact password into a form only
  they control, and Phase 10 already established that creating the account
  at all means personally vouching for that person. Automating "send them
  what the admin already set" doesn't cross any boundary that creating the
  account hadn't already crossed.

**Technologies touched**
- `Date.prototype.toLocaleString("en-IN", {...})` — used in
  `installationScheduledMessage()` to format a stored UTC `Date` as a
  readable Indian date/time in the notification text, rather than a raw
  ISO string a customer would have to decode themselves.

**Files created**
- `backend/src/services/notifications/events.js` (+ test)
- `backend/src/services/notifications/notifyEvents.js`

**Files changed**
- `backend/src/services/orderService.js` — notification calls wired into
  `createOrder` (COD), `verifyPayment` (UPI), `updateOrderStatus`,
  `updateDeliveryOrderStatus`, `scheduleInstallation`, `assignOrder`
- `backend/src/services/staffService.js` — `createDeliveryStaff` emails
  the new account's login credentials
- `backend/.env.example` — added `FRONTEND_URL`

**APIs implemented**
- None new — this phase adds behavior *behind* existing endpoints
  (checkout, admin order-status/assign/installation, delivery
  status/installation, staff creation), not new routes.

**Tests completed**
- 8 new automated unit tests (`node --test`), all passing — 71 total:
  every message-building function in `events.js` (order confirmed for
  both payment methods, status-change wording, installation-scheduled
  formatting, staff-account-created content, order-assigned content)
- Manual (this session): backend boots cleanly with the new imports; all
  71 tests pass
- **Live-tested on your machine**: placed a COD order and confirmed the
  "order confirmed" email+SMS logged correctly with the right items/total;
  moved the order through `out_for_delivery` and `delivered` and confirmed
  a fresh, correctly worded notification each time; created a new
  delivery-staff account and confirmed their login-credentials email
  logged with the right email/password; assigned two orders to that
  account and confirmed an "order assigned" notification for each;
  scheduled an installation and confirmed the date/time appeared correctly
  formatted (`30 Dec 2026, 1:54 pm`) in both the email and SMS text

**Pending learning topics (for later phases)**
- Order-cancelled and payment-failed notifications — deliberately left out
  of this phase's short list; worth adding once the first four events are
  confirmed useful in practice
- Notification *preferences* (an opt-out, or choosing email-only vs.
  SMS-only) — today, everyone gets every notification on every verified
  channel they have; a real business might want this configurable later
- WhatsApp as a channel — the roadmap names it as a future option; adding
  it would mean one new provider file (`whatsappProvider.js`, same shape
  as `emailProvider.js`/`smsProvider.js`) and nothing else changing,
  which is exactly what this phase's architecture is for

### Practical task (try this yourself)

1. Make sure your backend's `.env` still has `EMAIL_PROVIDER=console` and
   `SMS_PROVIDER=console` (the defaults) — this keeps notifications
   showing up in your backend's terminal instead of needing real
   Resend/MSG91 accounts.
2. Pull the latest code and restart your backend if it isn't already
   running with nodemon watching for changes.
3. Place a new COD order from the storefront. Watch your backend's
   terminal — you should see a `[DEV EMAIL — not actually sent]` block
   (and a `[DEV SMS — not actually sent]` block, if your test account has
   a verified mobile) with an "Order confirmed" subject, right after the
   order succeeds.
4. From `/admin/orders`, move that order's status to `out_for_delivery`,
   then `delivered` — confirm a new notification logs to the console each
   time.
5. Create a new delivery-staff account from `/admin/staff` — confirm a
   "Your Renuka Enterprises delivery account" notification logs to the
   console with the email and password you just set, in addition to the
   green success banner the dashboard already showed you.

### Interview / viva questions

1. Why does `events.js` never call `sendEmail()`/`sendSms()` directly, and
   why does that make it easier to test?
2. Why is the "order confirmed" notification sent from two different
   places in `orderService.js` (`createOrder` and `verifyPayment`) instead
   of one single place?
3. What would go wrong if `dispatch()` in `notifyEvents.js` let an email
   provider's exception propagate instead of catching it?
4. Why does Phase 11 only notify on `out_for_delivery` and `delivered`,
   and not on every possible `orderStatus` value?
5. If the business wanted to add WhatsApp notifications next year, which
   files would need to change, and which ones specifically *wouldn't*?

### Completion checklist
- [x] I placed a COD order and saw a confirmation notification logged to
      the backend console.
- [x] I changed an order's status to out-for-delivery/delivered and saw a
      new notification each time.
- [x] I created a delivery-staff account and saw their credentials
      notification logged to the console.
- [ ] I understand why a notification failure should never block or undo
      the action it's reporting on.

## Phase 12 — Security, testing & performance

**Concepts covered**
- **A security review finds concrete, exploitable problems — it isn't a
  checklist of generic best practices applied blindly.** This phase could
  have been "add helmet, add rate limiting, call it done." Instead, the
  actual backend was read line by line looking for places user input
  reaches something dangerous, and one genuinely serious bug was found
  this way: the product search filter (`GET /api/products?brand=...`)
  built a MongoDB regex directly from the query string. That's not a
  security problem in the abstract — it's a problem *because* a crafted
  value like `(a+)+$` is a real "ReDoS" (regex denial-of-service) pattern,
  and this was proven empirically in this session (a 36-character string
  took over 10 seconds against the unescaped pattern, and the same request
  needs no login at all). "OWASP hardening" only means something once you
  can point at the exact line and the exact exploit.
- **ReDoS (catastrophic backtracking) — why some regex patterns are
  dangerous and how escaping defuses them.** A regex engine backtracks
  when a pattern could match a string in more than one way; nested
  quantifiers like `(a+)+` create exponentially many ways to fail to
  match, and the engine tries all of them. `escapeRegExp()` turns every
  regex-special character (`.`, `*`, `+`, `(`, etc.) into its literal,
  escaped form, so user input can only ever match itself — never be
  interpreted as a pattern at all. The fix isn't "use a safer regex," it's
  "don't let user input become a regex in the first place."
- **Error-handling middleware in Express runs by signature, not by
  position in the list.** A function with four parameters —
  `(err, req, res, next)` — is treated specially: Express skips every
  ordinary (3-parameter) middleware and jumps straight to the next
  4-parameter one whenever something calls `next(err)`. That's why
  `jsonParseErrorHandler` can sit right after `express.json()` and still
  correctly catch its errors even though `finalErrorHandler` is registered
  much later, after every route — the error "jumps" past all the
  non-error middleware in between.
- **Never let an error object's own message reach the client.** The
  default behavior that was found and fixed — Express's built-in error
  page including a full stack trace with absolute file paths — is a
  classic case of forgetting that `error.message` and `error.stack` are
  written for a developer reading server logs, not for whoever happens to
  send a malformed request. The fix pattern is the same one this project
  already used in `authController.js`'s `handleAuthError()`: catch the
  real error, log it server-side, and always return a hand-written,
  generic message to the client.
- **Defense-in-depth isn't "fixing a vulnerability twice" — it's reducing
  how many separate things have to go right.** JWT verification here was
  never actually exploitable (a plain-string secret only works with HMAC
  algorithms), but pinning `algorithms: ["HS256"]` explicitly means a
  future code change can't accidentally weaken it without the tests
  failing first. Rate limiting works the same way: the ReDoS fix alone
  would have stopped the attack, but the general rate limiter is a second,
  independent reason any single bad request can't be fired at the server
  without limit.
- **A security review also has to say what it chose *not* to change, and
  why.** Rewriting the whole auth flow to httpOnly cookies, forcing a
  breaking `nodemon` downgrade for a dev-only finding, or adding
  pagination to a 30-SKU catalogue would all technically be "more secure"
  in isolation — but none of them fix a problem that currently exists in
  this app, and each has a real cost (a cookie-based auth flow needs CSRF
  protection it doesn't have today; a forced downgrade risks breaking the
  dev workflow for a finding that isn't reachable by an attacker). Every
  item in `docs/SECURITY.md`'s "reviewed and left as-is" section was
  looked at and rejected on purpose, not skipped.

**Technologies touched**
- `helmet` — one line (`app.use(helmet())`) that sets ~10 standard
  security headers (`Content-Security-Policy`, `Strict-Transport-Security`,
  `X-Content-Type-Options`, etc.) and removes the `X-Powered-By: Express`
  header that otherwise tells every visitor exactly what to target.
- `express-rate-limit` — in-memory per-IP request counting with a sliding
  window; returns `429 Too Many Requests` once a configured limit is hit.
  (In-memory means the count resets if the server restarts, and doesn't
  share state across multiple server instances — fine for this app's
  current single-instance deployment; a shared store like Redis would be
  the next step if that ever changes.)

**Files created**
- `backend/src/utils/regex.js` (+ test) — `escapeRegExp()`
- `backend/src/middleware/rateLimiters.js` — `generalLimiter`, `authLimiter`
- `backend/src/middleware/errorHandler.js` — `jsonParseErrorHandler`,
  `finalErrorHandler`
- `docs/SECURITY.md` — the full review writeup

**Files changed**
- `backend/src/services/productService.js` — `listProducts()`'s brand
  filter now escapes its input
- `backend/src/app.js` — wired in `helmet()`, both rate limiters, and
  both new error handlers
- `backend/src/utils/jwt.js` — pinned `algorithm`/`algorithms: ["HS256"]`
  explicitly in both `signToken()` and `verifyToken()`
- `backend/src/services/authService.js` — `loginUser()` now type-checks
  `email`/`password` before using them
- `backend/.env.example` — added `RATE_LIMIT_WINDOW_MINUTES`,
  `RATE_LIMIT_MAX_GENERAL`, `RATE_LIMIT_MAX_AUTH`
- `backend/package.json` — added `helmet`, `express-rate-limit`

**APIs implemented**
- None new — this phase hardens existing endpoints, it doesn't add routes.

**Tests completed**
- 5 new tests in `regex.test.js` (plain string unaffected, metacharacters
  treated literally, the exact ReDoS pattern proven inert, every claimed
  special character covered) + 1 new test in `jwt.test.js` (a hand-crafted
  `alg: "none"` forged token is rejected) — 76 total, all passing
- Manual, this session: empirically timed the ReDoS pattern before
  (10+ seconds, had to be killed with a timeout) and after the fix
  (2ms); booted the server and confirmed via `curl` that security headers
  are present, `X-Powered-By` is gone, and a malformed JSON body now
  returns a clean `{"error":"Invalid JSON in request body."}` instead of
  an HTML page with a stack trace; fired 8 login attempts against a
  5-request limit and confirmed attempts 6–8 returned `429`
- `npm audit` run on both `frontend` and `backend` — 0 vulnerabilities in
  production dependencies on either side
- **Live-tested on your machine**: pulled the code, ran `npm install`
  (caught and fixed one follow-up issue live — `express-rate-limit`'s
  default export is deprecated, switched to the named export, re-verified
  the warning was gone); backend booted cleanly with MongoDB connected;
  browsing, login, and cart all confirmed working exactly as before;
  confirmed every new security header in DevTools' Network tab, including
  `Ratelimit-Remaining` (proving the rate limiter is actively counting
  real requests); confirmed a malformed login request now returns a clean
  `{"error":"Invalid JSON in request body."}` instead of a stack trace;
  confirmed the exact ReDoS pattern this session had measured at 10+
  seconds before the fix now resolves in 93ms

**Pending learning topics (for later phases)**
- Express's `trust proxy` setting — rate limiting here keys off `req.ip`,
  which is only accurate once the app sits behind a real reverse proxy
  with this configured correctly; deferred to Phase 13, which knows the
  real deployment topology
- A third-party security audit or real penetration test before customer
  payments go live for real (this was a focused internal review, useful
  but not a substitute)
- Automated security scanning as a CI gate (`npm audit`, dependency
  update bots) — there's no CI pipeline yet to add it to

### Practical task (try this yourself)

1. Pull the latest code, `cd backend && npm install` (picks up `helmet`
   and `express-rate-limit`), then start the backend as usual.
2. Browse the storefront normally — products, cart, login, checkout —
   and confirm nothing looks or behaves differently. This phase changes
   *defenses*, not behavior, so a working site before this phase should
   still work exactly the same way after it.
3. Open your browser's DevTools → Network tab, click any API request, and
   look at the Response Headers. You should see `content-security-policy`,
   `x-content-type-options`, `strict-transport-security`, and others that
   weren't there before — and no more `x-powered-by: Express`.
4. From a terminal, try: `curl -i -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d '{bad json'`
   — confirm you get back `{"error":"Invalid JSON in request body."}`,
   not an HTML page.
5. Optional, to see the rate limiter fire: run the same login `curl`
   command (with valid-looking JSON this time, any email/password) more
   than 20 times in under a minute — confirm the later attempts return
   `429 Too many attempts...`.

### Interview / viva questions

1. What makes `new RegExp(userInput)` dangerous even if the resulting
   pattern is never shown back to the user?
2. Why does `jsonParseErrorHandler` work even though it's registered
   before most of the app's routes, not after them?
3. Why is OTP's own rate limiting (from Phase 4) not enough to protect
   the password-login endpoint, even though they're both "login" in a
   sense?
4. What's the difference between fixing something because it's
   exploitable versus fixing it for "defense in depth" — and why did this
   phase do both?
5. Why wasn't the JWT-in-localStorage tradeoff changed in this phase, even
   though it was explicitly flagged as a review item?

### Completion checklist
- [x] I pulled the latest code and confirmed the site still works exactly
      as before.
- [x] I saw the new security headers in my browser's Network tab.
- [x] I ran the malformed-JSON `curl` command and saw the clean error
      response instead of a stack trace.
- [ ] I understand why the product-search ReDoS was exploitable without
      any login, and why escaping the input (not "writing a safer regex")
      is the actual fix.

## Phase 13 — Deployment preparation & launch

**Concepts covered**
- **`trust proxy` and why `req.ip` lies behind a reverse proxy.** Render
  (like almost every host) puts your app behind its own proxy — every
  request your code sees actually came from that proxy, not the real
  visitor, so `req.ip` is the proxy's address for *every* request unless
  you tell Express otherwise. That breaks per-IP rate limiting (everyone
  looks like one client) and, worse, an attacker can forge the
  `X-Forwarded-For` header to make requests look like they're from
  different IPs and dodge the limit entirely — `app.set("trust proxy", 1)`
  tells Express exactly how many proxy hops to trust and trust only those.
  One subtlety that caused a real bug while building this:
  `parseTrustProxyValue()` must convert a numeric env-var string to an
  actual JS `number`, because Express's internal logic treats a `number`
  as "trust this many hops" but a `string` as "match this specific IP or
  subnet" — passing `"1"` through unconverted silently does the wrong
  thing.
- **A webhook is a second, independent way to learn the same fact.**
  Since Phase 8, a UPI payment was only ever confirmed by the customer's
  *own browser* calling back after Razorpay's widget succeeded. That
  leaves a real gap: Razorpay can have the money while this app never
  finds out, if the browser closes or loses network in that moment. A
  webhook closes the gap because Razorpay's own server calls your
  backend directly, with no dependency on the customer's browser ever
  cooperating again.
- **Webhook signature verification needs the exact bytes, not the parsed
  object.** `verifyWebhookSignature()` HMACs the *raw* request body —
  if Express parsed the JSON first and you re-serialized it to verify,
  even a semantically identical object could produce different bytes
  (key order, whitespace) and the signature would never match. That's
  why `webhookRoutes.js` uses `express.raw()` instead of
  `express.json()`, and why it has to be mounted *before* the app's own
  `express.json()` — once something has consumed and parsed the request
  stream, the raw bytes are gone.
- **A webhook's own API secret must be a different value from your other
  API secret.** `RAZORPAY_WEBHOOK_SECRET` is deliberately not the same as
  `RAZORPAY_KEY_SECRET` (used for the browser-callback signature) — two
  different trust boundaries (Razorpay's servers calling you vs. your own
  frontend reporting what the widget said) should never share a key,
  since compromising one must not compromise the other.
- **Idempotency matters more once retries are automatic and invisible.**
  Razorpay retries a webhook delivery that doesn't return `200`, and can
  occasionally redeliver one that already succeeded — so
  `confirmPaymentFromWebhook()` checks `if (order.paymentStatus === "paid") return order;`
  *before* doing anything else, making repeated delivery of the same
  event harmless. This also mirrors the existing `verifyPayment()`
  function's own idempotency guard (Phase 8) — the same principle, now
  needed for a path with no human in the loop to simply not double-click.
- **Not every webhook event should be trusted to mean what it sounds
  like.** `payment.failed` was deliberately *not* wired up to mark an
  order as failed, because a single Razorpay order can have several
  payment attempts (a failed one followed by a successful retry) — acting
  on an out-of-order `payment.failed` delivery could wrongly flip an
  already-paid order back to failed. Scoping the webhook to only
  `payment.captured` (the one unambiguous "money received" event) avoids
  that class of bug entirely, rather than trying to handle every event
  correctly.
- **Free-tier hosting is a real tradeoff, not a hidden catch.** A free
  Render Web Service sleeps after ~15 minutes idle and takes 30–60
  seconds to wake on the next request — worth knowing and accepting
  explicitly (as the project's zero-budget constraint requires) rather
  than discovering it by surprise after launch.

**Technologies touched**
- `express.raw()` — a body parser that leaves the request body as an
  untouched `Buffer`, instead of parsing it into a JS object like
  `express.json()` does. Needed whenever something downstream needs the
  exact original bytes (here, for HMAC signature verification).
- Render (backend hosting) and Vercel (frontend hosting) — both free,
  git-push-to-deploy platforms; see `docs/DEPLOYMENT.md` for the full
  setup.

**Files created**
- `backend/src/utils/trustProxy.js` (+ test) — `parseTrustProxyValue()`
- `backend/src/utils/razorpayKeyMode.js` (+ test) — `detectRazorpayKeyMode()`,
  `razorpayKeyModeWarning()`
- `backend/src/routes/webhookRoutes.js` — `POST /api/webhooks/razorpay`
- `backend/src/controllers/webhookController.js` — `handleRazorpayWebhook()`
- `docs/DEPLOYMENT.md` — full Render + Vercel + MongoDB Atlas deployment guide

**Files changed**
- `backend/src/app.js` — wired `trust proxy`, mounted the webhook route
  (before `express.json()`, after `helmet()`)
- `backend/src/index.js` — logs the key-mode mismatch warning at startup
- `backend/src/services/razorpayService.js` — added `verifyWebhookSignature()`
- `backend/src/services/orderService.js` — added `confirmPaymentFromWebhook()`,
  the webhook's idempotent counterpart to `verifyPayment()`
- `backend/.env.example` — added `TRUST_PROXY`, `RAZORPAY_WEBHOOK_SECRET`
- `docs/ARCHITECTURE.md` — new §6k explaining the webhook design
- `docs/RAZORPAY_SETUP.md` — new "Going live" + webhook dashboard section

**APIs implemented**
- `POST /api/webhooks/razorpay` — receives Razorpay's server-to-server
  payment notifications; not called by this app's own frontend at all,
  only by Razorpay's servers

**Tests completed**
- 13 new tests: 4 in `trustProxy.test.js`, 5 in `razorpayKeyMode.test.js`,
  4 in `razorpayService.test.js` (webhook signature accepted/rejected/
  wrong-secret/missing) — 90 total, all passing
- Manual, this session: booted with a deliberately mismatched test key +
  `NODE_ENV=production` and confirmed the exact expected warning printed;
  sent a webhook request with an invalid signature and confirmed a clean
  `400`, with `helmet()`'s headers still present and no `X-Powered-By`
  leak (an ordering bug caught and fixed in this same session); sent a
  validly-signed request with no database connected and confirmed a fast,
  clean `503` via the existing `requireDb` middleware, rather than hanging
  for Mongoose's ~30s default connection timeout
- **Not yet live-tested**: the full DB-touching path (a validly-signed
  webhook for a real order, confirming it flips to "paid" and the
  confirmation notification fires) needs a connected MongoDB and a real
  or dashboard-triggered Razorpay test webhook — pending the actual
  deployment in this phase, consistent with every previous phase's
  "verify it for real, not just in theory" standard once there's a live
  environment to verify it against

**Pending learning topics (for later phases)**
- Observing a real webhook delivery in Razorpay's own dashboard (it logs
  every attempt, response code, and retry) once deployed
- What actually happens on Render's free tier when a service is asleep
  and a webhook arrives — whether Razorpay's own delivery timeout is
  shorter than Render's wake-up time, and what that means in practice
- CI (automated tests running on every push) as a natural next step once
  the app is stable in production — deliberately not built now

### Practical task (try this yourself)

1. Read `backend/src/routes/webhookRoutes.js` and `app.js`'s middleware
   order around it, and explain out loud *why* the webhook route has to
   be mounted before `express.json()` — what would break, concretely, if
   it weren't?
2. Run `npm test` in `backend/` and find the 4 new tests in
   `razorpayService.test.js` for `verifyWebhookSignature` — try changing
   one byte of the test's "tampered body" and confirm the test still
   correctly fails to verify (i.e. the test itself is testing something
   real, not just always passing).
3. Once deployed (later in this phase), open the Razorpay dashboard's
   webhook log after a real test payment and look at what Razorpay
   actually sent — compare it against what `handleRazorpayWebhook()`
   expects.

### Interview / viva questions

1. Why can't `verifyWebhookSignature()` just re-serialize `req.body` to
   JSON and HMAC that, instead of needing the raw bytes?
2. Why does this webhook use a *different* secret from the one used to
   verify the browser's own payment callback, even though both ultimately
   confirm "this payment is real"?
3. What specifically could go wrong if `confirmPaymentFromWebhook()`
   didn't check `paymentStatus === "paid"` before acting?
4. Why does the webhook handler only act on `payment.captured` and
   deliberately ignore `payment.failed`, even though handling both might
   seem more "complete"?
5. What does Express's `trust proxy` setting actually change about how
   `req.ip` is computed, and why does that matter specifically for the
   rate limiter built in Phase 12?

### Completion checklist
- [ ] I understand why the webhook route needs the raw request body, and
      why that forces it to be mounted before `express.json()`.
- [ ] I understand what `trust proxy` fixes and why it only matters once
      the app is actually behind Render's reverse proxy.
- [ ] I've set up the Razorpay webhook in the dashboard and pointed it at
      my real deployed backend URL.
- [ ] I've placed one small real payment with live keys and confirmed it
      shows as paid, settles, and triggers the right notification.
