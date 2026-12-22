# Renuka Enterprises

A production e-commerce platform for **Renuka Enterprises**, Nashik, Maharashtra —
selling home inverters, batteries, solar inverters and solar batteries (Luminous,
Exide, Amaron, Microtek, Livguard), with distance-based delivery, paid installation,
UPI/COD checkout, an admin dashboard, and a delivery-person dashboard.

> Owner: Shivaji Jadhav · Established 1998 · 532, Sarda Cir, Shingada Talav,
> Koknipura, Nashik, Maharashtra 422001, India.

This is being built **phase by phase** (see [`docs/ROADMAP.md`](docs/ROADMAP.md)) as
both a real commercial site and a guided full-stack learning project. Do not expect a
finished app yet — each phase adds one working layer at a time.

## Project status

Currently on **Phase 1 — Planning, architecture and environment setup**. See:

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — tech stack and structural decisions
- [`docs/ROADMAP.md`](docs/ROADMAP.md) — all 13 phases
- [`docs/EXTERNAL_SERVICES_AND_COSTS.md`](docs/EXTERNAL_SERVICES_AND_COSTS.md) — what
  this will cost to run, and why
- [`docs/RISKS.md`](docs/RISKS.md) — known risks and how they're being handled
- [`docs/LEARNING_JOURNAL.md`](docs/LEARNING_JOURNAL.md) — what's been learned so far
- [`docs/PROGRESS_CHECKLIST.md`](docs/PROGRESS_CHECKLIST.md) — phase-by-phase checklist

## Repository layout

```
renuka-enterprises/
├── backend/     Node.js + Express API
├── frontend/    React + Vite customer-facing site
└── docs/        Architecture, roadmap, learning material
```

## Running it locally (Windows + VS Code)

Open this folder in VS Code, then in its integrated **PowerShell** terminal:

```powershell
npm install
npm run dev
```

This installs both workspaces and starts the backend (default `http://localhost:5000`)
and frontend (default `http://localhost:5173`) together. Stop with `Ctrl+C`.

To run just one side:

```powershell
npm run dev:backend
npm run dev:frontend
```

## License

Private/proprietary — all rights reserved by Renuka Enterprises.
