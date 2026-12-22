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
