# Setting Up Razorpay (Phase 8)

Phase 8 added real UPI payments via [Razorpay](https://razorpay.com), alongside
Cash on Delivery (which needs no account at all). This doc walks through
getting a **test-mode** Razorpay account — free, no business KYC, no real
money moves — so you can try the full checkout flow end to end.

## Test mode vs. live mode — the one thing to understand upfront

Razorpay accounts start in **Test Mode** the moment you sign up, with no KYC
or business verification required. In test mode:

- You get a separate pair of **Test API keys** (prefixed `rzp_test_...`).
- Test keys talk to a sandbox — no real money ever moves, even if you "pay"
  with a real-looking card or UPI ID.
- Razorpay publishes specific test UPI IDs/card numbers that always succeed
  or always fail, so you can try both outcomes on purpose (see below).

**Live Mode** (accepting real payments from real customers) is a separate
step later — it requires your business's KYC documents (PAN, bank account,
etc.) and Razorpay's approval, which can take a few days. That's a
when-you're-actually-ready-to-launch step, not needed for development or for
this phase. This app reads whichever key pair is in `backend/.env`, so
switching from test to live later is just swapping two values, not a code
change.

## Steps

1. Go to [dashboard.razorpay.com/signup](https://dashboard.razorpay.com/signup)
   and create an account with your email (or Google sign-in). No business
   details or KYC are asked for yet.
2. Once logged in, you land in the dashboard already in **Test Mode** (there's
   a toggle near the top — make sure it says "Test Mode", not "Live Mode").
3. Get your test keys: left sidebar → **Settings → API Keys** → **Generate
   Test Key**. Razorpay shows you a **Key Id** (starts `rzp_test_`) and a
   **Key Secret** — copy both immediately; the secret is only shown once.
4. In `backend/.env`, paste them in:
   ```
   RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
   RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxx
   ```
5. Restart the backend (`npm run dev` in `backend/`) so it picks up the keys.

That's it — no billing, no card, no waiting for approval.

## Trying a test payment

When you check out with "Pay by UPI", Razorpay's real Checkout widget opens
(same UI customers would see) — but because these are test keys, it's
running against the sandbox. Razorpay documents a few UPI IDs/cards that
behave predictably so you can test both outcomes:

- **To simulate a successful payment**, choose UPI in the widget and enter
  `success@razorpay` as the UPI ID.
- **To simulate a failed payment**, enter `failure@razorpay` instead.

(Razorpay's test-mode documentation lists other test values too — for cards,
OTPs, etc. — but UPI is this app's main path, so that's the one to try.)

## What to expect

- **A successful test payment**: the order page shows "Paid", confirming the
  backend's signature check accepted it.
- **A failed test payment**: the order shows "Payment failed" — you can then
  use the **Complete payment** button on that order to try again.
- **Closing the payment widget without paying**: the order stays "Payment
  pending" — same **Complete payment** button lets you resume it.
- **Cash on Delivery**: doesn't touch Razorpay at all — works immediately,
  with or without any of the above set up.

Tell me once you've tried this — paste whatever happens (success, failure, or
any error) and I'll help debug it, same as every other external service so
far.
