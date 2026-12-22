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
