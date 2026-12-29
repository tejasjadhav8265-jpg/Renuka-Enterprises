# Progress Checklist

## Phase 1 — Planning, architecture & environment setup

- [x] Repository created and cloned
- [x] Monorepo structure (`backend/`, `frontend/`, `docs/`) in place
- [x] Root `package.json` with npm workspaces + `concurrently` dev script
- [x] `docs/ARCHITECTURE.md`, `ROADMAP.md`, `EXTERNAL_SERVICES_AND_COSTS.md`,
      `RISKS.md`, `LEARNING_JOURNAL.md` written
- [x] Backend skeleton: Express app, `GET /api/health`, empty layered folders
- [x] Frontend skeleton: Vite + React, React Router, placeholder Home page
- [x] `.env.example` for both frontend and backend
- [x] Owner's photo staged at `frontend/public/images/owner-shivaji-jadhav.webp`
      (not yet rendered in UI — see Phase 2)
- [x] Both dev servers verified running (backend `/api/health`, frontend dev
      server + production build)
- [x] Phase 1 commit pushed to `main`

## Phase 2 — Logo, branding & responsive frontend
- [x] Original logo designed (shield + bolt mark): primary lockup, icon-only,
      favicon, SVG + PNG, light + dark variants — see `docs/BRAND.md`
- [x] Design tokens (`frontend/src/styles/tokens.css`): colors, spacing, type scale
- [x] Responsive `Header` (desktop inline nav / mobile hamburger) and `Footer`
- [x] `Layout` wrapper applied in `App.jsx`
- [x] Homepage rebuilt: hero, trusted-brands strip, About section with owner
      photo + bio, Phase-2 placeholder notice
- [x] Favicon wired into `index.html` (svg + ico + apple-touch-icon)
- [x] Verified in a real browser at desktop (1280px) and mobile (390px)
      viewports, including the mobile menu open/close interaction
- [x] Production build (`npm run build`) passes with no errors

## Phase 3 — Database, backend & authentication
- [x] `User` Mongoose model (hashed password, role, verification flags)
- [x] `backend/src/utils/password.js` (bcryptjs hash/verify) — unit tested
- [x] `backend/src/utils/jwt.js` (sign/verify) — unit tested
- [x] `backend/src/utils/validators.js` (registration input validation) — unit tested
- [x] `authService.js` (register/login/getUserById, generic error messages)
- [x] `authController.js` + `authRoutes.js` (`POST /register`, `POST /login`, `GET /me`)
- [x] `authMiddleware.js` (`requireAuth`, `requireRole`) for future RBAC
- [x] `requireDb` middleware — fails fast (503) instead of hanging when DB is down
- [x] `connectDB()` wired into server startup (non-fatal if it fails)
- [x] 11 automated unit tests, all passing (`node --test`), covering every
      piece of logic that doesn't need a live database
- [x] Live Atlas connection + full register/login/me flow tested **on your
      machine** (this cloud session's network can't reach Atlas, so this had
      to be verified locally): registered a real user, logged in, fetched
      `/me` with the returned token, and confirmed the response never
      contains a password field. Along the way, your network turned out to
      block `mongodb+srv://`'s DNS lookup — fixed by switching to the
      standard `mongodb://` connection string with explicit hostnames (see
      `docs/ATLAS_SETUP.md` for the diagnosis if it comes up again).

## Phase 4 — Google Sign-In, email OTP & mobile OTP
- [x] `User` model: optional `passwordHash`/`mobile`, `googleId`, `active` flag
- [x] `OtpChallenge` model + `utils/otp.js` (crypto-random 6-digit codes, bcrypt-hashed) — unit tested
- [x] `otpService.js`: request/verify with resend cooldown, hourly send cap, max-attempt lockout, old-code invalidation
- [x] Notification provider abstraction: `console` (dev/test, logs only) + real `resend`/`msg91` implementations behind env flags
- [x] `POST /api/auth/otp/request` + `POST /api/auth/otp/verify` (authenticated, tied to the user's own stored email/mobile — never a client-supplied address) + per-IP rate limiter
- [x] `PATCH /api/auth/profile/mobile` (for Google-only accounts to add a mobile number)
- [x] Google Sign-In: `google-auth-library` ID token verification, pure `decideGoogleAuthAction()` decision logic (login/link/create/conflict) — unit tested — + `googleAuthService.js` DB wiring + `POST /api/auth/google`
- [x] Account-linking security: an existing-but-unverified email is refused, not auto-linked (prevents the password-takeover attack — see `docs/ARCHITECTURE.md` §6b)
- [x] 10 new automated unit tests, all passing (21 total with Phase 3's), covering every piece of logic that doesn't need a live database/Google token
- [x] Frontend: `AuthContext`, `Login`/`Register`/`VerifyAccount` pages, resend-cooldown OTP UI, Google Sign-In button (with a clear placeholder when unconfigured), header login/logout state — visually verified via Playwright at desktop and mobile widths, including a real (DB-less) register attempt surfacing the backend's error cleanly in the UI
- [x] Live email/mobile OTP request+verify tested against your real Atlas
      database — confirmed: registered, verified both email and mobile
      codes from the backend terminal's dev-mode console log, reached the
      "you're all set" fully-verified page.
- [ ] Live Google Sign-In tested end-to-end — Google Cloud OAuth Client ID
      is created and configured, the button now renders correctly on both
      `/login` and `/register` (after fixing a client-side-navigation
      render-timing bug and working through a Google-side origin-allowlist
      propagation delay). Still pending: actually clicking it, picking an
      account, and confirming you land on `/verify-account` or `/` with your
      name shown in the header.

## Phase 5 — Product research & verified catalogue
- [x] `Product` model: brand/category/modelName/title, free-form `specs`,
      `referencePrice` (min/max + sources + check date — research only) and
      `sellingPrice` (null until the owner sets it) kept deliberately
      separate, `priceHistory`, `verificationStatus` workflow
- [x] `productService.js`: validation, CRUD, `setSellingPrice` (records
      price history), `verifyProduct`/`markNeedsUpdate` — unit tested
      (6 new tests, 27 total with Phases 3-4's)
- [x] `GET /api/products` + `GET /api/products/:id` (public, for Phase 6) and
      admin-only create/update/price/verify/needs-update routes
      (`requireAuth` + `requireRole("admin")`)
- [x] 7 real products researched (Luminous, Microtek, Livguard inverters;
      Exide, Amaron, Luminous, Livguard batteries) — every spec and price
      range cited to a real source, see `docs/PRODUCT_RESEARCH.md`
- [x] Seed script (`backend/src/scripts/seedProducts.js`) — boot-verified
      (route returns 503 without a DB, as expected; all imports parse)
- [x] Seed script run against your real Atlas database and verified live —
      `GET /api/products` confirmed all 7 products present with correct
      specs, reference prices, and sources.
- [ ] Owner has reviewed the researched data and set a real `sellingPrice`
      on each product (currently all `null` by design — see
      `docs/PRODUCT_RESEARCH.md`)

## Phase 6 — Browsing, comparison, wishlist & cart
- [x] `User.wishlist` field + `wishlistService.js` (unit tested, 4 new
      tests, 31 total with Phases 3-5's) + `GET/POST/DELETE /api/wishlist`
      (all require login — there's no guest wishlist)
- [x] `CartContext` — browser-local (`localStorage`), works without
      logging in, guards against adding a product with no `sellingPrice`
- [x] `WishlistContext` — backend-synced, refetches on login/logout
- [x] `/products` — category + brand filters, product cards (price-or-
      "contact us", add to cart, wishlist heart, compare checkbox)
- [x] `/products/:id` — full specs table, price, cart/wishlist actions
- [x] `/compare?ids=...` — side-by-side spec table, same category only
- [x] `/cart`, `/wishlist` pages; Header: real `/products` link, cart
      item-count badge, wishlist link when logged in
- [x] 4 new automated unit tests, all passing (31 total)
- [x] Manual (this session): frontend build succeeds; backend boots with
      the new wishlist routes mounted; Playwright-verified the error/empty
      states render cleanly with no database connected (Products page's
      "could not load" message, empty cart, empty compare, product-not-
      found) and that Home/Header show the new Cart link and updated copy
- [x] Live happy-path test on your machine — confirmed: browsed the real
      7-product catalogue (filters working, prices/"contact us" correct),
      added the priced product to cart (persisted, correct subtotal),
      saved a product to wishlist while logged in (confirmed on the
      wishlist page), compared two batteries side by side.

## Phase 7 — Address management & delivery pricing
- [x] `Address` model + `addressService.js` (validate, geocode, CRUD,
      set-default) + `GET/POST/PATCH/DELETE /api/addresses` and
      `POST /api/addresses/:id/set-default` (all require login)
- [x] `mapsService.js` — swappable provider (`MAPS_PROVIDER`), same pattern
      as `EMAIL_PROVIDER`/`SMS_PROVIDER`:
      - `osm` (default, free, no account): OpenStreetMap Nominatim geocoding
        + straight-line distance estimate (`haversineDistanceKm()`, pure,
        unit-tested) with a road-distance correction factor
      - `google` (opt-in, needs billing): real driving distance/time via
        Google's Geocoding + Routes APIs — see `docs/GOOGLE_MAPS_SETUP.md`
- [x] `deliveryService.js` — pure `calculateDeliveryFee()` (base fee + per-km
      rate beyond a free radius, hard cutoff beyond a max service radius)
      + `estimateDeliveryForAddress()` wiring it to a saved address and the
      shop's own coordinates; `POST /api/delivery/estimate` (requires login)
- [x] `geocodeShopAddress.js` script to get the shop's own precise
      coordinates rather than guessing them
- [x] Frontend: `/addresses` page (add/edit/delete/set-default), a
      delivery-estimate panel on `/cart` (address picker + estimate button)
- [x] 12 new automated unit tests, all passing (43 total)
- [x] Manual (this session): frontend build succeeds; backend boots with
      the new routes mounted; Playwright-verified `/addresses` redirects to
      `/login` when logged out and the cart's delivery-estimate panel shows
      the correct "log in" / "add an address" prompts with no database
      configured
- [x] Live test on your machine: saved a real address (geocoded correctly
      at street-level precision after a real bug was found and fixed — see
      below) and got a real delivery estimate: 11 km, ~26 min drive, ₹160
      fee, matching the fee formula exactly
- [ ] Optional, later: switch to `MAPS_PROVIDER=google` for real
      driving-distance accuracy once/if you're comfortable with a Google
      Cloud billing account (see `docs/GOOGLE_MAPS_SETUP.md`) — not
      required, the app works fully without it

## Phase 8 — Checkout, payment-time OTP, UPI/COD
- [x] `Order` model — item lines + address snapshotted at order time (not
      live references, so later edits/price changes never rewrite history),
      `paymentMethod`/`paymentStatus`/`orderStatus`, Razorpay fields,
      `otpVerifiedAt`
- [x] `"checkout_payment"` added to the existing `OtpChallenge` purpose enum
      — Phase 4's generic `otpService` reused as-is, no new OTP machinery
- [x] `orderService.js` — pure `computeOrderTotals()`; `createOrder()`
      re-fetches every item's current price from the database (never trusts
      the cart's submitted prices), re-verifies the fresh checkout OTP,
      recomputes the delivery fee via Phase 7's `deliveryService`, then (UPI)
      creates a Razorpay order or (COD) places the order directly;
      `verifyPayment()`, `retryPayment()`, `listOrders()`, `getOrder()`
- [x] `razorpayService.js` — `createRazorpayOrder()`; pure
      `verifyPaymentSignature()` (HMAC-SHA256, unit-tested with known
      matching/tampered/swapped signature pairs, no network call)
- [x] `POST /api/checkout/otp/request`, `POST /api/orders`,
      `POST /api/orders/:id/verify-payment`,
      `POST /api/orders/:id/retry-payment`, `GET /api/orders`,
      `GET /api/orders/:id` (all require login)
- [x] Frontend: `/checkout` page (address picker, live order summary, send/
      enter OTP, COD or UPI via Razorpay's real Checkout widget), `/orders`
      (history list), `/orders/:id` (confirmation + retry-payment for a
      stuck UPI order), "Proceed to Checkout" on `/cart`
- [x] 7 new automated unit tests, all passing (50 total)
- [x] Manual (this session): frontend build succeeds; backend boots with the
      new routes mounted; Playwright-verified `/checkout` and `/orders`
      redirect to `/login` when logged out, and `/cart` shows the new
      checkout button, with no database configured
- [x] Live test on your machine: placed a real Cash on Delivery order
      (confirmed on `/orders`), then a real UPI order via Razorpay's free
      test mode — paid with a test card + test OTP, redirected through
      Razorpay's real "Payment Successful" screen, and confirmed "Paid" on
      both the order confirmation page and `/orders`, proving the backend's
      signature verification genuinely accepted the payment
- [ ] Optional, later: Razorpay webhooks, once the backend is deployed
      somewhere with a public URL (Phase 13) — catches the edge case of a
      browser closing right after a successful payment but before the
      redirect-based verification runs

## Phase 9 — Admin dashboard
- [x] Admin bootstrap: `backend/src/scripts/promoteToAdmin.js` (one-time, no
      chicken-and-egg problem — the first admin can't be made through a
      dashboard that itself requires an admin to exist)
- [x] Products: `GET /api/products/admin` (sees inactive/unverified too),
      reuses Phase 5's create/update/price/verify/needs-update endpoints —
      all were admin-gated from day one, just had no UI until now
- [x] Inventory: `Product.stockQuantity` (default `null` = untracked, so
      every product seeded before this phase stays orderable exactly as
      before); `orderService.hasEnoughStock()` (pure, unit-tested) enforces
      it at checkout when set; no automatic decrement — the owner updates
      it directly, same as any other admin-edited field
- [x] Orders: richer `orderStatus` lifecycle (placed → confirmed →
      out_for_delivery → delivered, or cancelled), admin-only
      `GET /api/orders/admin`, `GET /api/orders/admin/:id`,
      `PATCH /api/orders/admin/:id/status` (also marks COD "paid" once
      collected)
- [x] Customers: `GET /api/admin/customers` — list with order count and
      total spent (aggregated from Order, not a field kept in sync by hand)
- [x] Business settings: `BusinessSettings` model (singleton), admin-editable
      delivery pricing (base fee/per-km fee/free-km radius/max service
      radius) — replaces the `DELIVERY_*` env-var placeholders Phase 7/8
      promised would move here; seeded from whatever those env vars held,
      so moving doesn't reset anyone's pricing
- [x] Audit log: `AuditLog` model (append-only), `recordAuditLog()` wired
      into every admin mutation (price changes, verification, order status,
      settings changes), `GET /api/admin/audit-log`
- [x] Frontend: `/admin` dashboard (client-side route guard — real access
      control stays server-side via `requireRole("admin")`), with tabs for
      Products, Orders, Customers, Settings, and Audit log
- [x] Unit tests: `businessSettingsService.test.js` (5), `hasEnoughStock`
      cases added to `orderService.test.js` (3) — backend test count 50 → 58
- [x] Verified: backend boots cleanly, new routes correctly return "Database
      is not connected" (not a crash) with no DB configured; frontend builds;
      Playwright confirms `/admin` redirects a logged-out visitor to `/login`
- [x] Live-verified: promoted a real account to admin, confirmed every tab
      loads correctly (Products, Orders, Customers, Settings, Audit log);
      changed an order's status and confirmed it persisted after a page
      refresh; edited delivery pricing and confirmed the new values are
      stored; set a product's stock to 0 and confirmed checkout correctly
      refuses to order it ("Only 0 of ... are in stock.")

## Phase 10 — Delivery-person dashboard & installation
- [x] Order model: `assignedTo` (ref to a `role: "delivery"` User, `null`
      until an admin assigns one), `installation` (`status`
      `not_scheduled`/`scheduled`/`completed`, `scheduledFor`, `notes`)
- [x] Staff accounts: `staffService.createDeliveryStaff()` — admin-created,
      pre-verified (no OTP — an admin vouches for a hired employee the
      same way an employer hands over a work login), always role
      `"delivery"` (never `"admin"`, even if asked — a compromised admin
      account minting more delivery accounts is a far smaller blast
      radius than it minting more admins)
- [x] Order service: `assignOrder()`, `scheduleInstallation()`,
      `completeInstallation()` (admin); `listOrdersForDelivery()`,
      `updateDeliveryOrderStatus()`, `completeInstallationAsDelivery()`
      (delivery-scoped, ownership-checked by querying
      `{ assignedTo: userId }` directly); pure, unit-tested
      `validateDeliveryUpdate()` restricts delivery staff to
      `out_for_delivery`/`delivered` and to marking only a COD order "paid"
- [x] Backend routes: `POST/GET /api/admin/staff`,
      `PATCH /api/orders/admin/:id/assign`,
      `PATCH /api/orders/admin/:id/installation`,
      `POST /api/orders/admin/:id/installation/complete`,
      `GET /api/orders/delivery`, `PATCH /api/orders/delivery/:id/status`,
      `POST /api/orders/delivery/:id/installation/complete` — audit-logged
      the same way every Phase 9 admin mutation is
- [x] Frontend: `/delivery` dashboard (assigned orders, mark out-for-
      delivery/delivered, collect COD cash, mark installation completed) for
      `role: "delivery"` accounts; `/admin/staff` tab (create + list
      delivery staff); `/admin/orders` extended with an "assign to" dropdown
      and installation scheduling controls
- [x] Backward-compatibility fix: `.lean()` order queries don't get
      Mongoose's schema defaults, so every pre-Phase-10 order (no
      `installation` field stored at all) would have come back with
      `installation: undefined` and crashed the frontend —
      `withInstallationDefault()` backfills it for both `.lean()`-based
      list endpoints
- [x] Unit tests: `validateDeliveryUpdate` cases added to
      `orderService.test.js` (5) — backend test count 58 → 63
- [x] Verified: backend boots cleanly, new routes correctly return "Database
      is not connected" (not a crash) with no DB configured; frontend
      builds; Playwright confirms both `/delivery` and `/admin/staff`
      redirect a logged-out visitor to `/login`, no console errors
- [x] Live-verified: created two delivery-staff accounts (Sudarshan Jadhav,
      Yash Mahajan); assigned orders to each from `/admin/orders`;
      confirmed each delivery account's `/delivery` dashboard shows only
      their own assigned order; ran a full order through
      out-for-delivery → delivered and confirmed the change reflects on
      the admin side too; scheduled an installation as admin, completed it
      as delivery; collected a COD payment from the delivery dashboard and
      confirmed it marks `paid`; confirmed every delivery-staff action
      appears in the audit log with the correct staff member's name as
      actor. Two small bugs found and fixed during this test: a status
      label (`out_for_delivery`) was rendering as "Out For_delivery"
      because `String.replace` only replaces the first match — fixed
      everywhere this pattern appeared; and the audit log's "Admin" column
      header was renamed to "Actor" since delivery-staff actions now
      appear there too.

## Phase 11 — Notifications & future integration architecture
- [x] Event layer on top of Phase 4's provider abstraction:
      `notifications/events.js` (pure message-building, one function per
      event), `notifications/notifyEvents.js` (dispatch — non-blocking,
      catches its own errors per channel, like `recordAuditLog`)
- [x] Order confirmed (fires once — at COD creation, or at UPI payment
      verification, never both)
- [x] Order status changed — only for `out_for_delivery`/`delivered` (the
      two a customer actually needs to hear about mid-flight)
- [x] Installation scheduled — customer notified with the date/time
- [x] Delivery-staff account created — staff member emailed their own
      login credentials automatically (previously the admin had to relay
      them manually)
- [x] Order assigned — delivery-staff member notified when an admin
      assigns them a new order
- [x] `FRONTEND_URL` env var added, used to build links inside
      notification emails
- [x] Unit tests: `events.test.js` (8 cases, all pure message-building
      functions) — backend test count 63 → 71
- [x] Verified: backend boots cleanly with the new imports; all 71 tests
      pass
- [x] Live-verified: placed a COD order and confirmed the "order confirmed"
      email+SMS logged correctly; moved it through `out_for_delivery` and
      `delivered` and confirmed a fresh notification each time; created a
      new delivery-staff account and confirmed their login-credentials
      email logged; assigned two orders to that account and confirmed an
      "order assigned" notification for each; scheduled an installation
      and confirmed the date/time appeared correctly formatted in both
      the email and SMS text

## Phase 12 — Security, testing & performance
- [x] Reviewed the whole backend for real, exploitable problems — not a
      generic checklist — and fixed what was found. Full writeup in
      `docs/SECURITY.md`.
- [x] **Fixed (critical)**: unauthenticated ReDoS in the public product
      search filter (`GET /api/products?brand=...` built an unescaped
      regex from user input) — `utils/regex.js`'s `escapeRegExp()`,
      empirically confirmed: the same malicious pattern went from a 10+
      second hang to 2ms once escaped
- [x] **Fixed (high)**: a malformed request body leaked a full server
      stack trace with absolute file paths to any client, no auth needed
      — `middleware/errorHandler.js` (JSON-parse error handler + a
      last-resort catch-all, both returning clean generic JSON)
- [x] **Fixed (medium)**: no rate limiting on login/register — unlike
      OTP, which already rate-limits itself — `middleware/rateLimiters.js`
      (`express-rate-limit`, env-configurable); live-tested: the 6th
      login attempt within the window correctly returned `429`
- [x] **Fixed (medium)**: missing security headers + leaked
      `X-Powered-By` — one `helmet()` call in `app.js`
- [x] **Fixed (low, defense-in-depth)**: JWT verification now pins
      `algorithms: ["HS256"]` explicitly; login now type-checks its input
      before using it
- [x] Reviewed and left as-is, with reasoning recorded in
      `docs/SECURITY.md`: JWT-in-localStorage, CSRF (not applicable),
      `npm audit` (clean except one pre-existing dev-only `nodemon`
      finding), database indexes/query shape (already solid)
- [x] Unit tests: `regex.test.js` (5 cases, including the exact ReDoS
      pattern) + one new `jwt.test.js` case (rejects an `alg: "none"`
      forged token) — backend test count 71 → 76
- [x] Verified: backend boots cleanly with the new dependencies
      (`helmet`, `express-rate-limit`); all 76 tests pass; live-tested
      the security headers, the clean JSON error response, and the rate
      limiter actually triggering at its configured threshold
- [x] Live-verified on your machine: pulled and installed cleanly (one
      follow-up fix needed — `express-rate-limit`'s default export was
      deprecated, switched to its named export, re-verified); backend
      boots with no warnings; browsing/login/cart all still worked
      normally; confirmed all the new security headers in DevTools
      (including `Ratelimit-Remaining`, proving the limiter is actively
      counting requests); confirmed a malformed login request now returns
      a clean JSON error instead of a stack trace; confirmed the exact
      ReDoS pattern that took 10+ seconds before the fix now resolves in
      93ms

## Phase 13 — Deployment preparation & launch
- [x] Scoped with the owner: free-tier-only hosting, Razorpay KYC approved with live
      keys available, no domain yet — launch on free subdomains
- [x] `trust proxy` setting, configurable via `TRUST_PROXY` (needed behind Render's
      reverse proxy — see `docs/SECURITY.md` and `backend/src/utils/trustProxy.js`)
- [x] Razorpay live/test key-mode mismatch startup warning
      (`backend/src/utils/razorpayKeyMode.js`)
- [x] Razorpay webhook endpoint (`POST /api/webhooks/razorpay`) — server-to-server
      payment confirmation, idempotent, signature-verified, scoped to `payment.captured`
      only (see `docs/ARCHITECTURE.md` §6k)
- [x] Unit tests for all of the above (13 new: 4 trust-proxy + 5 key-mode + 4 webhook
      signature)
- [x] `docs/DEPLOYMENT.md` — full Render + Vercel + MongoDB Atlas deployment guide
- [x] `docs/RAZORPAY_SETUP.md` — "Going live" + webhook dashboard setup section
- [ ] Render account created, backend deployed
- [ ] Vercel account created, frontend deployed
- [ ] Backend/frontend connected (CORS_ORIGIN, FRONTEND_URL, VITE_API_BASE_URL set to
      real deployed URLs)
- [ ] Razorpay webhook configured in the dashboard with the real deployed URL
- [ ] Full live verification against the deployed URLs (checklist in `DEPLOYMENT.md` §6)
- [ ] Switch to live Razorpay keys + one small real payment test
- [ ] `docs/LAUNCH_CHECKLIST.md` written
