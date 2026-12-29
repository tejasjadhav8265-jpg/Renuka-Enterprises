# Deployment Guide (Phase 13)

This is the final phase: getting the app actually live on the internet, on free hosting
tiers, with no domain purchase needed yet (free subdomains for now — see
`docs/EXTERNAL_SERVICES_AND_COSTS.md`). Unlike earlier phases, almost none of this is
new application code — it's real external accounts (Render, Vercel) that only you can
create, since they need your own sign-in and billing-free confirmation. This doc is the
reference; we'll also walk through it step by step together.

## The shape of the deployment

- **Database**: MongoDB Atlas (already set up since Phase 3) — no new account needed,
  just a Network Access change (see below).
- **Backend** (Node/Express API): [Render](https://render.com), free Web Service tier.
- **Frontend** (React/Vite static site): [Vercel](https://vercel.com), free Hobby tier.
- **Domain**: none yet — the app will be reachable at free subdomains
  (`your-app.onrender.com` and `your-app.vercel.app`). Nothing in the code hardcodes a
  domain, so adding a custom one later is a configuration change, not a rebuild.

## 1. MongoDB Atlas: tighten Network Access

`docs/ATLAS_SETUP.md` set Network Access to "Allow access from anywhere" (`0.0.0.0/0`)
for local development, noting this should be tightened for production. Render's free
tier doesn't publish a fixed outbound IP address the way some paid tiers do, so there
isn't a single specific IP to allowlist instead — **check this directly once your Render
service exists** (its dashboard may show "Outbound IP Addresses" under Settings; if so,
allowlist exactly those instead of `0.0.0.0/0`). If no specific IP is available on the
free tier, `0.0.0.0/0` stays necessary, and the real access control is Atlas's own
database **username and password** — which is why those must be strong, unique, and
never anything reused elsewhere (see the database user you created in `ATLAS_SETUP.md`
step 1.3).

## 2. Backend on Render

1. Go to [render.com](https://render.com) and sign up (GitHub sign-in is simplest — it
   also makes connecting your repo a one-click step next). No credit card needed for
   the free tier.
2. **New** → **Web Service** → connect your `renuka-enterprises` GitHub repo.
3. Configure the service:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: Free
4. **Environment Variables** — add every one of these (values are yours; this list is
   what `backend/.env.example` has accumulated across all 13 phases):

   | Variable | Production value |
   |---|---|
   | `NODE_ENV` | `production` |
   | `PORT` | leave unset — Render sets this itself |
   | `CORS_ORIGIN` | your Vercel URL once you have it (step 3) — update this after |
   | `MONGODB_URI` | your real Atlas connection string |
   | `JWT_SECRET` | your real secret (same one from local `.env`, or generate a fresh one) |
   | `JWT_EXPIRES_IN` | `7d` |
   | `GOOGLE_CLIENT_ID` | your real value |
   | `OTP_EXPIRY_MINUTES`, `OTP_RESEND_COOLDOWN_SECONDS`, `OTP_MAX_ATTEMPTS`, `OTP_MAX_SENDS_PER_HOUR` | same as local, or leave unset for the built-in defaults |
   | `EMAIL_PROVIDER`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL` | your real values — **not** `console` anymore, real customers need real emails |
   | `SMS_PROVIDER`, `MSG91_AUTH_KEY`, `MSG91_SENDER_ID` | your real values, same reason |
   | `CLOUDINARY_*` | your real values, if used |
   | `MAPS_PROVIDER`, `GOOGLE_MAPS_API_KEY`, `SHOP_LATITUDE`, `SHOP_LONGITUDE`, delivery pricing vars | same as local |
   | `PAYMENT_GATEWAY` | `razorpay` |
   | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | **start with your test keys** — switch to live only after the checklist in §5 below |
   | `RAZORPAY_WEBHOOK_SECRET` | from §4 below |
   | `FRONTEND_URL` | your Vercel URL once you have it (step 3) |
   | `RATE_LIMIT_WINDOW_MINUTES`, `RATE_LIMIT_MAX_GENERAL`, `RATE_LIMIT_MAX_AUTH` | same as local, or leave unset for defaults |
   | `TRUST_PROXY` | `1` — **this one is new and matters**: Render sits your app behind its own reverse proxy, and without this, every request looks like it comes from Render's proxy instead of the real visitor, breaking per-IP rate limiting (see `docs/SECURITY.md` and `backend/src/utils/trustProxy.js`) |

5. **Health Check Path**: `/api/health` (lets Render know the service is actually up,
   not just that the process started).
6. Click **Create Web Service**. First deploy takes a few minutes. Once live, Render
   gives you a URL like `https://renuka-enterprises-backend.onrender.com`.

**Free tier reality, stated plainly**: a free Render service "sleeps" after about 15
minutes with no traffic, and the *first* request after that wakes it back up — which can
take 30–60 seconds. That request will feel slow or even time out in a browser; every
request after it is normal speed until it sleeps again. This is a real tradeoff of free
hosting, not a bug — it's the one your cost constraint accepts, worth knowing about
before a customer hits it.

## 3. Frontend on Vercel

1. Go to [vercel.com](https://vercel.com) and sign up (GitHub sign-in again, simplest).
2. **Add New** → **Project** → import the same `renuka-enterprises` repo.
3. Configure:
   - **Root Directory**: `frontend`
   - **Framework Preset**: Vercel should auto-detect "Vite" — confirm it does.
   - **Build Command**: `npm run build` (default)
   - **Output Directory**: `dist` (default)
4. **Environment Variables**:
   | Variable | Value |
   |---|---|
   | `VITE_API_BASE_URL` | your Render backend URL + `/api`, e.g. `https://renuka-enterprises-backend.onrender.com/api` |
5. Click **Deploy**. Vercel gives you a URL like `https://renuka-enterprises.vercel.app`.

## 4. Connect the two (and set up the Razorpay webhook)

Now that both URLs are real:

1. Back in Render, update `CORS_ORIGIN` to your actual Vercel URL and `FRONTEND_URL` to
   the same value, then redeploy (Render redeploys automatically when you save an env
   var change, or trigger it manually).
2. In the Razorpay dashboard: **Settings → Webhooks → Add New Webhook**.
   - **Webhook URL**: `https://your-backend.onrender.com/api/webhooks/razorpay`
   - **Active events**: select only **`payment.captured`** (this app deliberately only
     acts on that one event — see `docs/ARCHITECTURE.md` §6k for why).
   - Razorpay shows you a **Webhook Secret** when you save — copy it into Render's
     `RAZORPAY_WEBHOOK_SECRET` env var, then redeploy.
3. Visit your Vercel URL and confirm the site loads and talks to the backend (try
   browsing products — if this works, the frontend is correctly reaching the backend).

## 5. Going live with real payments — a careful, explicit step

You already have Razorpay's live keys approved. Switching `RAZORPAY_KEY_ID`/
`RAZORPAY_KEY_SECRET` in Render from test to live is just two env var values — no code
change — but it means **real customer money starts moving**, so this gets its own
checklist rather than being bundled into step 2 above:

1. Everything else in this doc should already be live-tested first (see §6).
2. Switch the two Razorpay env vars to your live key pair (`rzp_live_...`).
3. **Place one small real payment yourself** — ₹1–10 worth, a real UPI payment from
   your own phone — before calling this "launched." This is the same principle this
   whole project has followed from Phase 1: never claim something works without
   actually testing it, and this is the one case where "testing it" means real money,
   so do it once, deliberately, in a small amount.
4. Confirm: the order shows "Paid" in the admin dashboard, the money actually arrives in
   your Razorpay settlement account (may take 1–2 business days to settle, that's normal
   and separate from the payment itself succeeding), and the order-confirmed email/SMS
   went out correctly.
5. `backend/src/utils/razorpayKeyMode.js` logs a startup warning if `NODE_ENV=production`
   but the key still looks like a test key, or vice versa — check Render's logs after
   switching to confirm no such warning appears.

## 6. Final verification checklist before calling this "launched"

- [ ] Backend health check (`https://your-backend.onrender.com/api/health`) returns
      `{"status":"ok", ...}`
- [ ] Frontend loads at its Vercel URL, products list correctly
- [ ] Register → OTP → login works end to end with real email/SMS providers (not
      `console`)
- [ ] A full checkout (both COD and UPI test-mode) works end to end against the
      deployed URLs
- [ ] Admin dashboard reachable and functional at the deployed URL
- [ ] Delivery-staff dashboard reachable and functional at the deployed URL
- [ ] Security headers present on the deployed backend (repeat the Phase 12 DevTools
      check, now against the real URL instead of localhost)
- [ ] Rate limiting active on the deployed backend
- [ ] MongoDB Atlas Network Access reviewed per §1 above
- [ ] Razorpay webhook configured and its secret set (§4)
- [ ] Only once everything above is confirmed: go live with real Razorpay keys (§5)

## Monitoring and backups (free-tier-appropriate)

- **Uptime monitoring**: [UptimeRobot](https://uptimerobot.com) free tier can ping
  `https://your-backend.onrender.com/api/health` every 5 minutes and email you if it
  goes down — useful since a free Render service sleeping isn't the same as it being
  *broken*, but a monitor still tells you quickly if something's actually wrong.
- **Logs**: Render's and Vercel's dashboards both show live logs for free — no extra
  service needed to see what's happening right now.
- **Backups**: MongoDB Atlas's free M0 tier has **no built-in automated backups** (that
  starts on paid tiers). Given the cost constraint, the pragmatic free mitigation is a
  periodic manual export — `mongodump` run by hand every so often, or Atlas's own
  **Export** feature from the cluster's dashboard — saved somewhere outside Atlas. This
  is a real, accepted gap at the free tier, not a solved problem; worth revisiting if
  the business outgrows the free tier (see `docs/RISKS.md`).

## What's deliberately not done in this phase

- No custom domain (see `docs/EXTERNAL_SERVICES_AND_COSTS.md` — not yet purchased;
  nothing here blocks adding one later).
- No CI/CD pipeline (automated tests on every push) — Render/Vercel's own "deploy on
  git push" already gives continuous *deployment*; continuous *integration* (running
  `npm test` automatically before that deploy) is a reasonable next step once this is
  stable, not required to launch.
- No paid monitoring/APM (Sentry, Datadog, etc.) — the free options above are the
  appropriate starting point given the cost constraint; revisit if traffic/stakes grow.
