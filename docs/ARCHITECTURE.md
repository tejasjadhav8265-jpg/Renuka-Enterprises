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

## 6b. Google Sign-In & OTP verification (Phase 4)

- **Three ways in, one `User` model**: password+email (Phase 3), Google
  Sign-In, or either plus OTP-verified email/mobile. `passwordHash`,
  `mobile`, and `googleId` are all optional at the schema level (a
  Google-only account has no password; a brand-new Google account has no
  mobile yet) — `authService` enforces the real rules (e.g. a password
  login needs a `passwordHash` to exist) rather than the schema.
- **`active` flag**: the one field the rest of the app should check to
  decide if an account is usable. It only flips to `true` once both
  `emailVerified` and `mobileVerified` are true — recomputed by
  `authService.recomputeActive()` after any OTP success or Google linking.
- **OTP design** (`models/OtpChallenge.js`, `services/otpService.js`,
  `utils/otp.js`): a 6-digit code (via `crypto.randomInt`, not
  `Math.random()` — the latter isn't cryptographically secure) is hashed
  with bcrypt before storage, never stored or returned in plain text.
  Defense in depth: a resend cooldown, an hourly send cap per identifier,
  and a max-attempts cap per code, all configurable via `.env`. Requesting
  a new code invalidates any earlier unconsumed one for the same
  (identifier, purpose), so an old code can't still be used after a resend.
- **OTP requests are tied to the logged-in user, not a client-supplied
  address**: `POST /api/auth/otp/request` always sends to the
  *authenticated* user's own stored email/mobile — never an address the
  client passes in. Otherwise a logged-in attacker could spam OTP messages
  to any email or phone number they typed in, at this app's expense.
- **Dev/test mode for delivery** (`services/notifications/`): email/SMS
  "sending" is a swappable provider — `console` (default) just logs the
  code to this server's terminal, so the whole OTP flow is testable with
  zero external accounts. Switching to real delivery (`EMAIL_PROVIDER=resend`,
  `SMS_PROVIDER=msg91`) is a `.env` change only; no code changes. See
  `docs/EXTERNAL_SERVICES_AND_COSTS.md` for provider setup, including the
  India-specific DLT template requirement for SMS.
- **Google Sign-In account linking, and the attack it prevents**
  (`services/googleAuthDecision.js`, `services/googleAuthService.js`): the
  *decision* of what to do (log in / link / create / refuse) is a pure,
  dependency-free function, kept separate from the database/network code
  around it specifically so it's unit-testable without a real Google token
  or database. The one subtle rule it encodes: if someone's Google email
  matches an **existing but unverified** account, we refuse to auto-link —
  an attacker could have registered that email with a password of their
  own choosing without ever controlling the real inbox (so it stays
  unverified forever for them); auto-linking would let that attacker's
  password keep working on what's now the real owner's account. Only an
  already-*verified* existing account is safe to link automatically.
- **Google token verification happens server-side**
  (`verifyGoogleIdToken`): the frontend never trusts the Google button's
  response by itself — it hands the signed token to the backend, which
  asks Google's own library to verify the signature, expiry, and that the
  token was really issued for this app's Client ID, before trusting any of
  its contents (email, name, etc.).

## 6c. Product catalogue (Phase 5)

- **Two separate prices on every product**: `referencePrice` (a min/max range
  from online research, with source URLs and a check date — context only) and
  `sellingPrice` (what Renuka Enterprises actually charges, `null` until the
  owner sets it). The code never derives one from the other. This matters
  because real online listings for the same exact model varied by thousands
  of rupees depending on seller and date — storing a single scraped number as
  "the price" would have been exactly the kind of fabrication the project
  rules forbid, just laundered through a web search instead of made up
  outright. See `docs/PRODUCT_RESEARCH.md` for what was found and where.
- **`specs` is a free-form object**, not a rigid schema, because an inverter's
  specs (VA rating, waveform, input voltage range) and a battery's (Ah
  capacity, electrolyte volume, dry/wet weight) share almost no fields — a
  fixed schema would force meaningless values onto whichever category didn't
  need a given field.
- **`priceHistory`**: every time `sellingPrice` changes via
  `productService.setSellingPrice()`, the old value (if any) is pushed onto
  `priceHistory` before being overwritten — so there's a real audit trail of
  what this business has charged over time, not just the current figure.
- **`verificationStatus`** (`pending` / `verified` / `needs_update`) is the
  approval-workflow field: a product only counts as ready for the public
  catalogue (Phase 6) once it's `verified`. There's no dashboard UI for this
  yet (Phase 9), but the access control is real now — only an admin-role
  user can call `verifyProduct`/`markNeedsUpdate`/`setSellingPrice`.
- **Public vs. admin routes**: `GET /api/products` and `GET /api/products/:id`
  need no auth (Phase 6's product browsing calls these directly). Every
  route that changes a product requires `requireAuth` + `requireRole("admin")`
  — the same middleware Phase 3 built, reused rather than re-invented.

## 6d. Browsing, comparison, wishlist & cart (Phase 6)

- **Cart is browser-local (`localStorage`), not backend-persisted, and
  works without logging in.** This is the standard e-commerce pattern:
  people can add things to a cart while just browsing, and only need to
  log in once they actually try to check out (Phase 8). Each cart line
  item stores a *snapshot* of the price at add-time — Phase 8's checkout
  will re-fetch each product's current `sellingPrice` from the backend
  rather than trusting anything sitting in a browser, since a price is
  exactly the kind of value this project's rules say the frontend must
  never be trusted with.
- **Wishlist is the opposite**: backend-persisted (a `wishlist` array of
  Product ids on the `User` model) and requires login, because the whole
  point of a wishlist is that it follows you across devices and sessions —
  a `localStorage` wishlist would quietly vanish the moment you switched
  phones or cleared your browser.
- **Comparison is restricted to one category at a time** (can't compare an
  inverter against a battery) because their `specs` objects share almost no
  fields — a cross-category compare table would mostly be empty cells. The
  Products page enforces this client-side (the first product you select
  for comparison "locks in" that category for the rest of the selection).
- **No product photos yet** — cards and detail pages show brand/specs/price
  instead. Real product photography is a separate, later task (needs
  actual photos of actual stock, not stock images), tracked rather than
  silently faked with placeholder images that look real.

## 6e. Address management & delivery pricing (Phase 7)

- **Addresses store text *and* coordinates.** When you save an address, the
  backend geocodes it (turns "532, Sarda Cir, ... 422001" into a precise
  latitude/longitude) and stores both — the text for display, the
  coordinates for actually calculating a distance. If geocoding fails (a
  typo, an address that can't be found), saving the address fails too, with
  a message asking you to check it — storing an unverifiable address would
  make every later delivery estimate for it meaningless.
- **Distance calculation is a swappable provider**, same pattern as Phase
  4's `EMAIL_PROVIDER`/`SMS_PROVIDER`: `mapsService.js` picks an
  implementation based on `MAPS_PROVIDER`, and the rest of the app
  (`addressService.js`, `deliveryService.js`) never knows which.
  - **`osm` (the default)** — free, no account, no API key. Geocoding via
    OpenStreetMap's Nominatim service; distance as a straight-line
    ("as the crow flies") calculation stretched by a fixed road-distance
    correction factor, since there's no real road-routing data to work
    from. Good enough for a small local business, not traffic-aware.
    - **Real-world finding, not a guess**: a genuine address with two
      informal locality names ("Dhruv Nagar", "Gangapur Shivar" — common in
      Indian addresses, and often not in OpenStreetMap's data at all)
      failed to geocode as one combined query, even though each name
      resolves fine on its own alongside the city. `osmProvider.js` now
      tries several progressively shorter versions of the address before
      giving up, and tags the result `precision: "precise"` or
      `"approximate"` depending on which one matched — shown to the owner
      on `/addresses` rather than silently presented as exact when it isn't.
  - **`google` (opt-in)** — real driving distance/time via Google's
    Geocoding API and Routes API. More accurate, but needs a Google Cloud
    billing account (a card on file) — see `docs/GOOGLE_MAPS_SETUP.md`.
  - The underlying straight-line math (`haversineDistanceKm()`) is a small
    pure function, so it's unit-tested directly with known coordinate pairs
    rather than needing a live network call.
- **Distance is calculated live, not cached** — a per-km rate could change,
  so a stale cached distance is fine but a stale cached *fee* isn't.
- **The fee formula is deliberately simple and separate from both the
  distance calculation and the pricing numbers**: `baseFee + max(0,
  distanceKm - freeKm) * perKmFee`, with a hard cutoff (`maxServiceKm`)
  beyond which delivery isn't offered at all — this is
  `calculateDeliveryFee()` in `deliveryService.js`, a small pure function
  with no DB/network access, so it's unit-tested directly with plain
  numbers.
- **The pricing numbers themselves (`DELIVERY_BASE_FEE`, etc.) are
  placeholders**, not researched figures — same spirit as Phase 5's
  `sellingPrice` being left to the owner rather than invented. They live in
  `.env` for now and move to the admin-editable `BusinessSettings` model in
  Phase 9.
- **A billed API key, if you ever add one, is server-side only.** Unlike
  Phase 4's Google OAuth Client ID (which is public by design — it ships in
  the frontend bundle), `GOOGLE_MAPS_API_KEY` would be billing-enabled and
  must never reach a browser; every call that might use it
  (`mapsService.js`) runs on the backend.

## 6f. Checkout, payment-time OTP, UPI/COD (Phase 8)

- **An order is priced from the live catalogue at order time, never from
  what the browser sends.** The cart (`CartContext`, localStorage-only) only
  ever submits `{productId, quantity}` pairs; `orderService.createOrder()`
  re-reads each product's current `sellingPrice` from the database and
  builds the order lines itself. This is the same "never trust a
  frontend-submitted price" rule noted since Phase 6's cart, now actually
  enforced at the one place that moves money. Editing localStorage to claim
  a lower price does nothing — the order is still priced off the real
  catalogue.
- **The delivery fee is recomputed too**, via the same
  `deliveryService.estimateDeliveryForAddress()` Phase 7 built for the
  cart's estimate — not trusted from whatever number the checkout page
  displayed a few seconds earlier, in case pricing or the address changed
  in between.
- **A fresh OTP is required immediately before every order, COD included** —
  this is the master prompt's "payment-time OTP re-verification"
  requirement. It reuses Phase 4's `otpService` entirely (a new `purpose:
  "checkout_payment"` on the existing `OtpChallenge` model is the only
  change needed there — another payoff of building that service generically
  instead of hardcoding it to registration). The code is checked inside
  `createOrder()` itself, right before the order document is written, not
  at some earlier "verified" step — a stale "already verified once this
  session" flag would defeat the point of asking again.
- **UPI payments go through Razorpay** (test mode — see
  `docs/RAZORPAY_SETUP.md`), using the pattern Razorpay's own docs
  recommend for a web checkout:
  1. Backend creates a Razorpay order (`razorpayService.createRazorpayOrder()`)
     for the exact total `orderService` just computed — Razorpay never sees
     or trusts a client-supplied amount either.
  2. Frontend opens Razorpay's official Checkout widget
     (`checkout.razorpay.com/v1/checkout.js` — there's no npm package for
     this part; it only exists as a hosted script) with that order id.
  3. On completion, Razorpay hands the frontend a payment id, order id, and
     **signature**. The frontend relays all three to
     `POST /api/orders/:id/verify-payment`.
  4. The backend recomputes that signature itself
     (`razorpayService.verifyPaymentSignature()` — a pure HMAC-SHA256 check,
     unit-tested with known good/bad/tampered signature pairs, no network
     call) and only marks the order "paid" if it matches. **This step is
     what actually proves payment happened** — a browser calling "it
     succeeded!" proves nothing on its own, since any client-side callback
     can be faked; only someone holding the account's secret key (Razorpay,
     and this backend) can produce a signature that matches.
- **A pending UPI order can be resumed** (`retryPayment()` /
  `POST /api/orders/:id/retry-payment`) if the customer closes the widget
  before paying, or a payment attempt fails — reopens a fresh Razorpay order
  for the same total rather than forcing a whole new checkout.
- **Known gap, deliberately deferred**: Razorpay also supports **webhooks**
  (a server-to-server notification Razorpay sends on payment events), which
  catch the edge case of a customer's browser closing right after a
  successful payment but before the redirect-based verification above runs.
  Webhooks need a publicly reachable HTTPS URL, which a local dev setup
  doesn't have — this is revisited once Phase 13 deploys the backend
  somewhere public.
- **Order status is deliberately minimal for now**: `paymentStatus`
  (pending/paid/failed) and `orderStatus` (placed/cancelled) are all Phase 8
  needs. Richer lifecycle tracking (shipped, out for delivery, delivered)
  belongs to Phase 9's admin dashboard and Phase 10's delivery dashboard,
  which actually act on those states.

## 6g. Admin dashboard (Phase 9)

- **The access control already existed — only the UI was missing.**
  `requireRole("admin")` and a `role` claim in the JWT were both built in
  Phase 3/4, and every product-catalogue write endpoint has been
  `requireAuth + requireRole("admin")`-gated since Phase 5. Phase 9 mostly
  adds a dashboard that *calls* endpoints that were already real, plus the
  genuinely new pieces: inventory, richer order status, customers, business
  settings, and an audit log.
- **Bootstrapping the first admin can't go through the dashboard itself** —
  a dashboard gated on "you must already be an admin" can't be how the
  first admin is created. `backend/src/scripts/promoteToAdmin.js` is a
  one-time, run-from-the-terminal script for exactly this, the same pattern
  as Phase 7's `geocodeShopAddress.js`.
- **Inventory is owner-reported, not system-tracked.** `stockQuantity`
  defaults to `null` ("not tracked" — what every product seeded before this
  phase effectively has, so nothing already in the catalogue became
  unorderable the moment this field existed). When the owner sets a real
  number, `orderService` starts enforcing it
  (`hasEnoughStock()` — pure and unit-tested). There's deliberately no
  automatic decrement when an order is placed or paid: a small shop with a
  physical counter sells the same stock in person too, so a number the
  website quietly decremented would drift from reality anyway. The owner
  updates it directly, the same as price or any other field — simpler, and
  honest about what the system can actually know.
- **Order status has no enforced state machine.** An admin can set
  `orderStatus` to any of `placed`/`confirmed`/`out_for_delivery`/
  `delivered`/`cancelled` in any order, including "backwards." This is an
  internal tool for one trusted business owner, not customer self-service —
  the cost of a state machine (more code, more edge cases) isn't worth it
  to prevent a mistake the owner can just as easily fix by picking the
  right value again.
- **Business settings replace env-var placeholders, seeded not reset.**
  `BusinessSettings` is a singleton document (`findOne()`, not looked up by
  id) holding the four delivery-pricing numbers Phase 7/8 read from
  `DELIVERY_*` env vars. The first time anything reads it,
  `businessSettingsService.getBusinessSettings()` creates it seeded from
  whatever those env vars held — so turning this on doesn't silently reset
  anyone's already-configured pricing back to generic defaults.
  `deliveryService.getDeliverySettings()` is now an `async` database read
  instead of a synchronous env-var read; `calculateDeliveryFee()` itself
  stays a plain, synchronous, unit-tested pure function either way — only
  where the settings *come from* changed, not the fee math.
- **The audit log is append-only and never blocks the action it describes.**
  `recordAuditLog()` is called *after* a mutation (a price change, an order
  status update, a settings change) has already succeeded, and it swallows
  its own errors rather than throwing — a logging failure should never
  undo or block the real action. `details` is a loose, untyped object by
  design: a price change's before/after shape has nothing in common with a
  settings change's, and forcing one rigid schema on both would mean
  inventing fields that don't apply.
- **The dashboard's route guard is UX, not security.** `AdminLayout`
  checks `user.role === "admin"` client-side purely to decide what to show
  — hiding the dashboard from people who shouldn't see its nav at all. The
  actual access control is server-side: every `/api/admin/*`,
  `/api/products/admin*`, and `/api/orders/admin*` endpoint independently
  re-checks `requireRole("admin")`. If the frontend check were ever buggy
  or removed, nothing would actually become accessible that wasn't already
  protected at the API.

Both `backend/` and `frontend/` have a `.env.example` file. This lists **every**
variable the whole 13-phase project will eventually need (database URL, JWT secret,
Google OAuth keys, Cloudinary keys, email/SMS provider keys, payment gateway keys,
Google Maps key) — with no real values. This is a common convention: `.env.example` is
committed to Git so anyone (including future-you) knows what to configure; the real
`.env` file (with actual secrets) is listed in `.gitignore` and never committed.

## 6h. Delivery-person dashboard & installation (Phase 10)

- **Delivery staff get a narrower trust boundary than admin, enforced in
  code.** Admin's `updateOrderStatus()` accepts any `orderStatus`/
  `paymentStatus` value, because it's one trusted owner correcting their
  own mistakes. Delivery staff are not the owner, so
  `updateDeliveryOrderStatus()` runs every change through a pure, exported,
  unit-tested validator (`validateDeliveryUpdate()`): `orderStatus` can
  only move to `out_for_delivery` or `delivered` (never `cancelled`,
  `placed`, or `confirmed` — only an admin reverses or confirms an order),
  and `paymentStatus` can only be set to `"paid"`, and only on a
  `paymentMethod: "cod"` order (a UPI order's payment status is decided
  solely by Razorpay's signature verification — Phase 8 — and delivery
  staff never touch it).
- **Ownership is checked at the database query, not after the fact.**
  `listOrdersForDelivery()` and `updateDeliveryOrderStatus()` both filter
  by `{ assignedTo: userId }` directly in the `Order.findOne`/`find` call —
  a delivery account can't even *see* an order's data, let alone change
  it, if it isn't assigned to them. This is the same pattern as Phase 6's
  cart ownership checks, just on a different field.
- **Admin-created staff accounts skip the OTP flow entirely, on purpose.**
  `staffService.createDeliveryStaff()` sets `emailVerified`, `mobileVerified`,
  and `active` to `true` immediately at creation — no code sent, nothing to
  wait on. The trust basis is different from customer self-registration
  (Phase 4): there, a stranger is proving they own an email/phone. Here, an
  admin is personally vouching for someone they hired, the same basis an
  employer has when handing someone a work login directly.
- **The staff-creation endpoint can only ever create role `"delivery"`,
  never `"admin"`,** even though the admin calling it could ask for
  anything. If it could mint more admins, a single compromised admin
  account would turn into "the attacker can create as many admin accounts
  as they like" — a materially worse blast radius than "they can create
  delivery accounts." Creating a *second* admin still requires the same
  deliberate, out-of-band step as the first one (`promoteToAdmin.js`), on
  purpose.
- **`.lean()` queries don't get Mongoose's schema defaults — a real bug
  this phase had to account for.** Every order placed before Phase 10 has
  no `installation` field at all in MongoDB. A plain `Order.findById()`
  fills in the schema's nested defaults when it hydrates the document into
  a full Mongoose object, but `.lean()` (used by the admin and delivery
  order-listing endpoints, for speed) returns exactly what's stored, with
  no default-filling. Both `.lean()`-based list functions now explicitly
  backfill a missing `installation` object
  (`withInstallationDefault()`) so old and new orders look identical over
  the API — the same category of bug as Phase 9's `stockQuantity`
  default, caught the same way: by asking "what does an *old* document
  actually have stored?" before trusting a schema default to appear.
- **Installation scheduling is optional, not automatic.** Not every order
  needs an installer visit (a battery swap a customer can do themselves
  doesn't), so `installation.status` starts `"not_scheduled"` and an admin
  only sets a date when a visit is actually needed. A delivery account can
  mark a *scheduled* installation `"completed"` (`completeInstallationAsDelivery`,
  ownership-checked the same way as status updates), but can't schedule
  one in the first place — scheduling is a business decision, completing
  one is a field report.

## 6i. Notifications & future integration architecture (Phase 11)

- **An event layer sits on top of Phase 4's provider abstraction, not a
  replacement for it.** `sendEmail()`/`sendSms()` (in `notificationService.js`)
  already didn't know or care whether they were really hitting Resend/MSG91
  or just logging to the console — they're a channel abstraction. Phase 11
  adds a layer *above* that: `notifications/events.js` turns "this thing
  happened" into "here's what the message says," and `notifications/
  notifyEvents.js` turns that into "now actually send it." Neither new file
  knows anything about Resend or MSG91 specifically — swapping providers,
  or adding a new channel (WhatsApp, push notifications) later, touches
  neither file; it's still only `EMAIL_PROVIDER`/`SMS_PROVIDER` in `.env`
  and the provider files themselves. This is the "no vendor lock-in" the
  roadmap names: the lock-in-prone part (an HTTP call to a specific vendor)
  stays isolated in one small, swappable place.
- **Message-building is pure and unit-tested; sending is not, by design.**
  Every function in `events.js` takes plain data in and returns
  `{emailSubject, emailText, smsText}` — no database read, no network
  call, no live Mongoose document. That's what makes 8 new unit tests
  possible with zero mocking. `notifyEvents.js`'s `dispatch()` is the
  untested, I/O-heavy half — verified live instead, the same split Phase 7
  used for fee math vs. real geocoding, and Phase 9 used for settings
  validation vs. the database read/write around it.
- **Notifications are a side effect, never a precondition.** Exactly like
  `recordAuditLog()`: every notify call happens *after* the real action
  (an order already created, a status already saved) has succeeded, and
  `dispatch()` catches and logs its own failures per-channel rather than
  throwing. A down email provider should never be the reason an order
  placement, a status update, or an installation booking fails — the
  customer still gets their order even if the "your order is confirmed"
  email doesn't arrive.
- **Which moments actually get a notification, and why only those.** A
  customer hears about: order confirmed (once — at COD creation, or at UPI
  payment verification, never both, since a UPI order isn't *real* yet
  until it's paid), `out_for_delivery`, `delivered`, and installation
  scheduled. Deliberately not every possible event: "placed-but-unpaid"
  and "cancelled" don't notify yet (see §7) — picking a short, meaningful
  list first and growing it later beats wiring every possible event up
  front and producing noise nobody reads.
- **Delivery staff get emailed their own login credentials at account
  creation.** Until now, an admin had to manually relay a new hire's
  password after creating their account (`AdminStaff.jsx`'s "share the
  email and password you set" instruction). `staffAccountCreatedMessage()`
  sends it automatically instead — reasonable here specifically because,
  per Phase 10's reasoning, the admin is already personally vouching for
  this person's identity by creating the account; emailing a password only
  that same admin just typed into a form they control isn't a new trust
  boundary, just saving the admin a manual step.

## 6j. Security review (Phase 12)

A real security review of the backend — not a checklist exercise, an
actual search for exploitable problems and a fix for each one found. Full
writeup, including exact findings, fixes, and what was deliberately left
as-is with reasoning, lives in [`SECURITY.md`](SECURITY.md); summary:

- **Fixed**: an unauthenticated ReDoS (regex denial-of-service) in the
  public product-search filter — `backend/src/utils/regex.js`'s
  `escapeRegExp()`, used in `productService.listProducts()`.
- **Fixed**: stack traces (with absolute server file paths) leaking to any
  client on a malformed request — `backend/src/middleware/errorHandler.js`.
- **Fixed**: no rate limiting on login/register, unlike OTP (which already
  rate-limits itself) — `backend/src/middleware/rateLimiters.js`
  (`express-rate-limit`), env-configurable like Phase 4's OTP thresholds.
- **Fixed**: missing security headers and a leaked `X-Powered-By` — one
  `helmet()` call in `app.js`.
- **Fixed, defense-in-depth**: JWT verification now pins `algorithms:
  ["HS256"]` explicitly rather than relying on the library's inference;
  login now type-checks its input before using it.
- **Reviewed, left as-is**: JWT-in-`localStorage` (Phase 3's tradeoff,
  reconfirmed — no XSS vector found that would make it a live risk);
  CSRF (not applicable — auth uses a Bearer header, not cookies); `npm
  audit` (clean on both frontend/backend production dependencies; one
  pre-existing dev-only `nodemon` finding, not reachable by a remote
  attacker, left rather than force a breaking downgrade); database
  indexes and query shape (already solid — unique constraints enforced at
  the schema level, admin lists already bound their `limit`).
- Deferred to Phase 13 (needs the real deployment topology to configure
  correctly): Express's `trust proxy` setting, which rate limiting's
  per-IP keying depends on once the app sits behind a real reverse proxy.

## 6k. Razorpay webhooks & deployment (Phase 13)

Deploying gives the app something it never had before: a stable public HTTPS URL —
which is exactly what a payment-gateway webhook needs. Full deployment steps live in
[`DEPLOYMENT.md`](DEPLOYMENT.md); this section covers the one piece of new application
logic this phase added, now that going live with real money made the gap worth closing.

**The gap being closed**: before this phase, a UPI payment was only ever confirmed by
`orderService.verifyPayment()`, called from the *frontend*, after Razorpay's Checkout
widget reports success in the customer's own browser (§6f). If that browser closes or
loses network in the moment between "Razorpay received the money" and "the frontend told
our backend," Razorpay has been paid but this app never finds out — the order sits on
"payment pending" forever, with no way for the system itself to notice.

**The fix**: `backend/src/routes/webhookRoutes.js` adds
`POST /api/webhooks/razorpay`, which Razorpay calls directly, server-to-server,
independent of any customer's browser, whenever a payment is captured.
`services/razorpayService.js`'s new `verifyWebhookSignature()` checks the delivery is
genuinely from Razorpay (HMAC-SHA256 of the *raw* request body, signed with a Webhook
Secret that's deliberately a different value from the API key secret used for the
browser-callback signature) before anything in the payload is trusted.
`orderService.js`'s new `confirmPaymentFromWebhook()` is the idempotent counterpart to
`verifyPayment()` — safe to call more than once for the same payment (Razorpay retries
a webhook delivery that doesn't return `200`), and with no `userId` to scope by, since a
webhook call isn't a logged-in session; its trust comes entirely from the signature
check that already ran.

**Why this route is mounted before `express.json()`**: signature verification needs the
*exact bytes* Razorpay sent, not a re-serialized copy of the parsed object (which could
differ byte-for-byte and always fail to verify). `app.js` mounts `webhookRoutes` with
its own `express.raw()` parsing ahead of the app-wide `express.json()`, so this is the
only body-parsing that ever touches it — see the comments in `app.js` and
`webhookRoutes.js` for the exact ordering, which also matters for `helmet()`'s headers
to still apply.

**Deliberately narrow scope**: only the `payment.captured` event is acted on.
`payment.failed` is *not* treated as "this order failed," because a single Razorpay
order can have several payment attempts — an earlier failed attempt's webhook arriving
after a later successful one's could otherwise wrongly flip an already-paid order back
to failed. A failed attempt is already visible to the customer in their own browser,
which is what the existing retry-payment flow (§6f) is for.

## 7. What's deliberately *not* built yet

As of Phase 13: no product photos, no automatic stock decrement (see §6g), no way for
delivery staff to see a map or route of their day's deliveries (just a flat list —
routing/optimization isn't in the master prompt's scope), no notification for an order
being cancelled or a UPI payment failing (§6i deliberately started with a short list of
events), no user-facing notification *preferences* (an opt-out, a "digest" mode) —
everyone gets every notification their account is eligible for, on every verified
channel they have. No custom domain, no CI pipeline, no paid monitoring (see
`DEPLOYMENT.md`'s "What's deliberately not done" section for the deployment-specific
list and why). Building more than this now — before the foundations are explained and
tested — would violate the "no uncontrolled, all-at-once generation" instruction and
would leave you with code you don't understand. Each phase in
[`ROADMAP.md`](ROADMAP.md)
adds exactly one working layer.
