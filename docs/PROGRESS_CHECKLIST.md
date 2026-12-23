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
- [ ] Live Google Sign-In tested end-to-end — **pending on your machine**,
      see `docs/GOOGLE_OAUTH_SETUP.md` (this cloud session has no Google
      OAuth Client ID)
- [ ] Live email/mobile OTP request+verify tested against your real Atlas
      database (dev/test "console" mode still needed for this — it doesn't
      require Resend/MSG91 accounts, just your backend terminal open to read
      the printed code)

## Phase 5 — Product research & verified catalogue
- [ ] Not started

## Phase 6 — Browsing, comparison, wishlist & cart
- [ ] Not started

## Phase 7 — Address management & delivery pricing
- [ ] Not started

## Phase 8 — Checkout, payment-time OTP, UPI/COD
- [ ] Not started

## Phase 9 — Admin dashboard
- [ ] Not started

## Phase 10 — Delivery-person dashboard & installation
- [ ] Not started

## Phase 11 — Notifications & future integration architecture
- [ ] Not started

## Phase 12 — Security, testing & performance
- [ ] Not started

## Phase 13 — Deployment preparation & launch
- [ ] Not started
