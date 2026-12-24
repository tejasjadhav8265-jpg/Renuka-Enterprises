# Setting Up Google Maps (Phase 7) — Optional

> **This is optional, not required.** By default this app uses `osmProvider`
> — free, no account, no card, no setup — for both geocoding and distance
> estimation. This doc is for later, if you ever want to switch to real
> Google-powered driving distance/time instead of the straight-line estimate.
> Everything below requires an account and a card on file, same situation as
> MongoDB Atlas (Phase 3) and Google Sign-In (Phase 4) needing accounts only
> you can create.

## Why Google Maps needs a credit card, unlike Phase 4's Google Sign-In

Phase 4's Google Sign-In button is completely free, no card required.
**Google Maps is different: Google requires a billing account (a card on
file) before it will issue you a Maps API key at all**, even though every
new account also gets a recurring monthly free credit that comfortably
covers a small business's usage. You will not be charged unless your usage
goes past that free credit — but the card has to be there first. This is
exactly why this app defaults to the free `osmProvider` instead.

## What you get by switching to Google (and what you give up by not switching)

`osmProvider` (the default) estimates distance as a straight line between
two points, stretched by a fixed factor to roughly approximate real roads —
it has no idea about actual streets, one-ways, or traffic. `googleProvider`
calculates the real driving route. For a small town/city business the
difference is usually small, but it grows for addresses separated by rivers,
highways, or indirect roads.

## What you're creating, in plain terms

- **Two APIs enabled** on your Google Cloud project: the **Geocoding API**
  (turns a typed address into map coordinates) and the **Routes API**
  (calculates real driving distance/time between two coordinates).
- **One API key** — a secret used only by the *backend* (never sent to a
  customer's browser, unlike the OAuth Client ID from Phase 4) — restricted
  so it can only call those two APIs, nothing else on your account.

## Steps

1. Go to the [Google Cloud Console](https://console.cloud.google.com/) and
   select the same project you created for Google Sign-In in Phase 4 (or
   create one if you somehow skipped that).
2. Set up billing: left sidebar → **Billing** → follow the prompts to add a
   payment method. (If billing is already set up from something else, skip
   this.)
3. Enable the two APIs: left sidebar → **APIs & Services → Library**, then
   search for and enable, one at a time:
   - **Geocoding API**
   - **Routes API**
4. Create the key: **APIs & Services → Credentials → Create Credentials →
   API key**. Google generates a key immediately — copy it.
5. Restrict the key (important — this limits what the key can be used for
   if it ever leaked): click the new key to edit it.
   - Under **API restrictions**, choose **Restrict key**, then tick only
     **Geocoding API** and **Routes API**.
   - Leave **Application restrictions** as "None" for now (this key is only
     ever called from your own backend server, not a browser, so IP/referrer
     restrictions matter more once you deploy — a note for Phase 13).
   - Save.
6. In `backend/.env`, set `MAPS_PROVIDER=google` and paste the key into
   `GOOGLE_MAPS_API_KEY=`.
7. Restart the backend (`npm run dev` in `backend/`) so it picks up the key.
8. Run the shop-geocoding script to get your shop's precise coordinates
   (replacing the placeholder values already in `.env`):
   ```
   node src/scripts/geocodeShopAddress.js
   ```
   It prints two lines (`SHOP_LATITUDE=...` / `SHOP_LONGITUDE=...`) — paste
   them into `backend/.env`, replacing the existing `SHOP_LATITUDE`/
   `SHOP_LONGITUDE` values, then restart the backend again.

## Pricing you should know about

See `docs/EXTERNAL_SERVICES_AND_COSTS.md` for the rough per-request cost —
small enough that a local shop's real usage should stay inside the free
monthly credit, but worth glancing at before real customers start using it.

## What to expect the first time

- Adding an address on `/addresses` will fail with "Could not verify this
  address" if the Geocoding API can't find it — usually a typo, but worth
  double-checking the API key and that billing is active if every address
  fails.
- A delivery estimate for an address far outside Nashik will come back as
  "outside our delivery area" rather than a fee — that's the
  `DELIVERY_MAX_SERVICE_KM` setting working as intended, not a bug.

Tell me once you've done this — paste whatever happens (success, or any
error) and I'll help debug it, same as Atlas and Google Sign-In.
