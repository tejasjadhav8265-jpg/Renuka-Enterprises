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
| 7 | Address management & delivery pricing | ⏳ **Code complete, unit-tested, boot/error-state verified.** Saved addresses, delivery-fee estimate, Nashik-area service radius. Distance is free by default (OpenStreetMap geocoding + straight-line estimate, no account needed) — real Google-powered driving distance is an opt-in upgrade later (see `docs/GOOGLE_MAPS_SETUP.md`). Awaiting your own live test. |
| 8 | Checkout, payment-time OTP, UPI/COD | Order flow, fresh OTP re-verification, Razorpay/Cashfree integration, COD confirmation. |
| 9 | Admin dashboard | Products, pricing, inventory, orders, customers, business settings, audit logs. |
| 10 | Delivery-person dashboard & installation | Assigned orders, status updates, COD collection confirmation, installation scheduling. |
| 11 | Notifications & future integration architecture | Event-driven notification service (email/SMS now; WhatsApp/AI-ready later), no vendor lock-in. |
| 12 | Security, testing & performance | OWASP hardening, automated test suite, load/performance checks. |
| 13 | Deployment preparation & launch | Production environments, domain, monitoring, backup/recovery docs, launch checklist. |

## Guiding rules carried through every phase

- Never fabricate product prices, specs or availability — verify from real sources or
  mark "pending review."
- Never trust frontend-submitted prices, quantities, or delivery charges — the backend
  always recalculates.
- All business-identity details (email, GST, address, pricing, charges) stay
  **admin-editable**, never hardcoded.
- No feature ships to "production" status without an explanation of what it does, why,
  and how to test it — this is a learning project as much as a commercial one.
