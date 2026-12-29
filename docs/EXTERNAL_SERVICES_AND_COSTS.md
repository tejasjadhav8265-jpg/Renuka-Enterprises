# External Services & Rough Cost Estimates

**Important:** every figure below is a rough, approximate estimate for planning
purposes only — gathered from general market knowledge, not a live quote from any
provider. Re-check actual current pricing on each provider's own site before
committing to spend, and treat anything time-sensitive (transaction fee %, free-tier
limits) as subject to change.

| Service | Used for | Needed from phase | Rough cost |
|---|---|---|---|
| MongoDB Atlas | Primary database | 3 | Free M0 tier to start; paid tiers begin around $9/month once you outgrow it |
| Vercel | Frontend hosting | 13 | **Chosen, free Hobby tier** — no card required |
| Render | Backend hosting | 13 | **Chosen, free Web Service tier** — no card required. Sleeps after ~15 min idle; first request after that takes 30–60s to wake it (see `docs/DEPLOYMENT.md`) |
| Cloudinary (or similar) | Product image storage/CDN | 5 | Free tier (~25GB storage/bandwidth) covers a small catalogue; paid tiers scale from there |
| Email provider (e.g. Resend, SendGrid) | OTP emails, order confirmations | 4 | Free tiers typically cover a few hundred to a few thousand emails/month |
| SMS/OTP provider (e.g. MSG91, Twilio) | Mobile OTP | 4 | Pay-per-SMS; roughly ₹0.15–0.25 per SMS in India, no meaningful free tier. **Also requires a one-time DLT template registration — see note below.** |
| Google Maps Routes API (optional) | Delivery distance calculation | 7 | **Not used by default** — default is free (OpenStreetMap Nominatim + straight-line estimate, no account needed). Only if you opt in: pay-per-request after Google's monthly free credit; usage-based, and requires a billing account (card on file) |
| Razorpay | UPI payment processing | 8 | **Free to develop with** — test-mode API keys need no KYC, no card, no bank account (see `docs/RAZORPAY_SETUP.md`). Only going live (accepting real customer payments) needs business KYC, bank settlement setup, and Razorpay's standard ~2% per-transaction fee |
| Domain name | Branding, professional email | 2–13 | Roughly ₹800–1500/year for a `.com` or `.in` domain |
| Google OAuth (Sign-In) | "Continue with Google" | 4 | Free |

## DLT registration (India SMS — a real, easy-to-miss requirement)

Sending SMS to Indian mobile numbers requires the message template to be
pre-registered on a **DLT (Distributed Ledger Technology)** platform via
your telecom operator (e.g. Jio, Airtel), as mandated by TRAI (the telecom
regulator) to fight SMS spam. This isn't something MSG91/Twilio can skip —
it's a legal requirement on top of their service. An unregistered template
isn't rejected with an error; carriers silently drop the message, which
makes it a confusing first failure if you don't know to expect it. Budget
some real time for this (a few days of approval turnaround, typically free
or low-cost) before SMS OTP can go live — well before Phase 4's OTP code
needs to actually send a real SMS (dev/test mode works without it, see
`docs/ARCHITECTURE.md` §6b).

## What's missing today (per the business's current status)

- **Business email**: not yet available — admin settings must allow adding one later
  without code changes.
- **GST registration**: not yet registered — tax settings must support adding a GSTIN
  later.
- **Domain**: not yet purchased — nothing should hardcode a domain name.
- **Payment gateway account**: Phase 8 was built and tested against Razorpay's free
  test mode, which needs no KYC. The business's current personal UPI is not
  automatically eligible to go *live* on a commercial gateway, though — Razorpay's
  KYC/bank-account-linking approval should start well before accepting real customer
  payments, since it can take time to approve.

## Free-tier-first approach

Every service above has a free or near-free tier suitable for development and initial
low-traffic launch. Nothing paid needs to be activated during Phase 1–7. Any step that
would spend real money (buying a domain, upgrading a paid tier, activating a live
payment gateway) will be called out explicitly and needs your go-ahead first.
