# Development Roadmap — 13 Phases

Each phase is built, explained, and tested before the next begins. Nothing here is
built out of order.

| # | Phase | Scope |
|---|---|---|
| 1 | Planning, architecture & environment setup | ✅ **Done.** Repo structure, docs, runnable skeleton (this phase). |
| 2 | Logo, branding & responsive frontend | ✅ **Done.** Original logo, color system, owner photo wired into an About section, responsive layout shell. |
| 3 | Database, backend & authentication | ✅ **Done — fully verified.** Mongoose models, password hashing, JWT, role-based access, live Atlas register/login/me round-trip confirmed. |
| 4 | Google Sign-In, email OTP & mobile OTP | ⏳ **Code complete, unit-tested, UI-verified.** Google Sign-In, OTP infra (dev/test mode), login/register/verify-account pages — live Google + real-provider testing pending (see `docs/GOOGLE_OAUTH_SETUP.md`). |
| 5 | Product research & verified catalogue | ✅ **Done — fully verified.** Product model, catalogue API, admin verification/pricing workflow; 7 real researched products seeded and confirmed in the live Atlas database (owner sets `sellingPrice` on each as an ongoing business decision, not a build task — see `docs/PRODUCT_RESEARCH.md`). |
| 6 | Browsing, comparison, wishlist & cart | ✅ **Done — fully verified.** Product listing + filters, product detail, same-category compare, guest-friendly localStorage cart, login-gated backend wishlist — live-tested end to end on your machine against the real 7-product catalogue. |
| 7 | Address management & delivery pricing | ✅ **Done — fully verified.** Saved addresses (free OpenStreetMap geocoding, no account needed), delivery-fee estimate (straight-line distance estimate), Nashik-area service radius. Live-tested on your machine: real address saved and a correct delivery estimate (11 km, ₹160) returned. Real Google-powered driving distance stays available as an opt-in upgrade (see `docs/GOOGLE_MAPS_SETUP.md`). |
| 8 | Checkout, payment-time OTP, UPI/COD | ✅ **Done — fully verified.** Order model (re-priced server-side from the live catalogue, never trusting the cart), fresh checkout-time OTP re-verification, Razorpay UPI integration (test mode) with real HMAC signature verification, Cash on Delivery. Live-tested on your machine: both a COD order and a real Razorpay test-mode UPI payment placed, paid, and confirmed end to end. |
| 9 | Admin dashboard | ✅ **Done — fully verified.** Product management (incl. stock), richer order lifecycle, customer list, admin-editable delivery pricing (BusinessSettings), append-only audit log — all behind real `requireRole("admin")` access control. Live-tested on your machine: every tab confirmed working, an order status change persisted and appeared in the audit log, a delivery-pricing edit took effect, and a product set to 0 stock was correctly refused at checkout. |
| 10 | Delivery-person dashboard & installation | ✅ **Done — fully verified.** Admin-created delivery-staff accounts (role `delivery`, pre-verified — no OTP needed since an admin vouches for them), admin "assign order to staff" + installation scheduling, a delivery-staff dashboard (assigned orders, mark out-for-delivery/delivered, confirm COD cash collected, mark installation completed) — all scoped so delivery staff can only touch their own assigned orders and only make the moves this role is allowed to make. Live-tested on your machine with two separate delivery-staff accounts: order assignment, status updates, COD collection, installation scheduling/completion, and audit-log attribution all confirmed working end to end. |
| 11 | Notifications & future integration architecture | ✅ **Done — fully verified.** An event-driven notification layer on top of Phase 4's email/SMS provider abstraction: a customer is notified when their order is confirmed, moves to out-for-delivery/delivered, or gets an installation scheduled; a delivery-staff account is emailed its login credentials at creation and notified whenever an order is assigned to it. All fire-and-forget — a notification failure never blocks or undoes the real action, same as the audit log. Live-tested on your machine: every one of the five events logged the correct email/SMS content at the right moment. |
| 12 | Security, testing & performance | ✅ **Done — fully verified.** A real security review of the backend found and fixed a critical unauthenticated ReDoS (regex denial-of-service) in the product search filter, stack-trace leakage to any client on a malformed request, missing rate limiting on login/register, missing security headers, and two smaller JWT/validation hardenings — see `docs/SECURITY.md` for the full writeup, including what was reviewed and deliberately left as-is. Live-tested on your machine: the exact malicious pattern that took 10+ seconds before the fix now resolves in 93ms, security headers and the rate limiter confirmed active in DevTools, and a malformed request now returns a clean error instead of a stack trace. |
| 13 | Deployment preparation & launch | ⏳ **Code complete, unit-tested — deployment itself pending.** Scoped with the owner: free-tier-only hosting (Render + Vercel), Razorpay KYC approved with live keys available, no domain yet. Added a `trust proxy` setting (needed behind Render's reverse proxy), a Razorpay live/test key-mode mismatch startup warning, and a Razorpay webhook (`payment.captured`) for server-to-server payment confirmation independent of the customer's browser — see `docs/ARCHITECTURE.md` §6k and `docs/DEPLOYMENT.md`. Still pending: the actual Render/Vercel account setup and deploy, connecting them, and the real-money live-payment test. |

## Guiding rules carried through every phase

- Never fabricate product prices, specs or availability — verify from real sources or
  mark "pending review."
- Never trust frontend-submitted prices, quantities, or delivery charges — the backend
  always recalculates.
- All business-identity details (email, GST, address, pricing, charges) stay
  **admin-editable**, never hardcoded.
- No feature ships to "production" status without an explanation of what it does, why,
  and how to test it — this is a learning project as much as a commercial one.
