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
- [ ] Not started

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
