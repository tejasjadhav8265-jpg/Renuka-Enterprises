# Known Risks & How They're Handled

This is a real commercial site, so risks are tracked explicitly rather than discovered
in production.

## 1. Product data accuracy

Incorrect specs, fabricated prices, or outdated market prices can mislead real
customers and cause real financial/reputational loss. **Mitigation**: Phase 5 builds a
research-and-verification workflow — every product needs source references, a
verification timestamp, and admin approval before it's publicly purchasable. No price
is presented as "verified" unless it genuinely was.

## 2. OTP & payment-time security

OTP codes and payment-time re-verification exist to protect both the customer and the
business. **Mitigation**: Phase 4/8 will implement secure random generation, hashed
storage, expiry, attempt limits, and rate limiting — never plain-text OTPs, never
OTPs in API responses or logs, and a clearly isolated test mode that can't accidentally
run in production.

## 3. Payment gateway onboarding time

Razorpay/Cashfree require business KYC and bank settlement setup before they can
process real payments — this is not instant. **Mitigation**: start onboarding
research/paperwork well before Phase 8 is reached, so it isn't a last-minute blocker.

## 4. "Low maintenance" is a direction, not a guarantee

No commercial website runs forever without any attention. Security patches, dependency
upgrades, and third-party API changes (Maps, payment gateway, email/SMS providers)
will occasionally need action. **Mitigation**: admin-configurable settings, managed
services (Atlas, Vercel, Render), and a documented maintenance schedule (added in
later phases) reduce — but do not eliminate — this.

## 5. Incomplete business registration details

No business email, no GST registration, no domain yet. **Mitigation**: every one of
these is treated as admin-editable configuration, never hardcoded, so the site can
launch now and these can be added later without a rebuild.

## 6. Single point of failure (one owner/developer)

There's one person building and, initially, operating this. **Mitigation**: thorough
documentation (this `docs/` folder), a learning journal, and admin/delivery manuals
(built in later phases) so the system is operable even if memory of "why" fades.
