# Phase 5 Product Research Notes

Research date: **24 December 2026** (web search). This file exists so every price
and spec in the seeded catalogue (`backend/src/scripts/productSeedData.js`) can be
traced back to a real source — per the project's "never fabricate product data"
rule. If a price looks wrong later, check here first to see what it was based on
and when, then re-verify online before trusting it.

## Why there's no single "the price" for most products

Real India retail listings for the *same exact model* disagreed by thousands of
rupees — e.g. the Luminous Zelio+ 1100 showed ₹6,467 on Flipkart the same week
Luminous's own site listed ₹10,000. This isn't a data-entry mistake on anyone's
part — it reflects real retailer discounting, MRP-vs-street-price gaps, and
listings of different ages. So each seeded product stores a `referencePrice.min`/
`referencePrice.max` range with its sources, not one number, and that range is
explicitly **not** what Renuka Enterprises charges — see "Two prices" below.

## Two prices, two very different meanings

- **`referencePrice`** — what online research found. For context only. Never
  show this to a customer as "the price."
- **`sellingPrice`** — what Renuka Enterprises actually charges. Only the
  business owner can set this correctly (based on his own purchase cost and
  margin), so every seeded product leaves it `null`. Phase 9's admin dashboard
  will be the normal way to set/change it; until then, `PATCH /api/products/:id/price`
  (admin-only) does it directly, with the change recorded in `priceHistory`.

## Scope of this starter catalogue

7 products across the 5 brands Renuka Enterprises carries (`frontend/src/config/business.js`),
covering the two categories most central to the business (inverters, batteries).
Dedicated solar panel/solar-inverter SKUs and the remaining
brand/category combinations (e.g. Exide or Amaron inverters, a Microtek battery)
are not yet in the catalogue — this is a deliberate starting scope, not an
oversight, and can be expanded the same way (research → cite sources → seed)
whenever more products are needed.

## Per-product research notes

### Luminous Zelio+ 1100 (inverter)
- Specs confirmed consistent across the official Luminous site and multiple
  retailers: 900 VA, 756 W, pure sine wave, 12 V, recommends a 135-180 Ah battery.
- Warranty conflicted: official site says 36 months, several marketplaces say 24 —
  seeded as 24 (the more conservative, more commonly quoted figure).
- Price: official site ₹8,699-₹10,000; marketplaces ₹6,200-₹6,700. Seeded range
  ₹6,200-₹10,000.
- Sources: [luminousindia.com](https://www.luminousindia.com/home-inverters/zelio-1100), [Flipkart](https://www.flipkart.com/luminous-zelio-1100-12v-v2-sine-wave-ups-e-comm-pure-inverter/p/itmf4u2rvqbn32yq)

### Microtek UPS SEBz 1100VA (inverter)
- Specs: 950 VA rated, 760 W output, 12 V, pure sine wave, battery not included.
- Backup-time figures conflicted badly across listings (3 hrs vs 8 hrs) — this
  depends entirely on which battery is paired with it, so it's not stored as a
  fixed spec.
- Price: ₹4,850 (IndiaMART dealer) to ₹5,900 (GeM, bundled-battery listing).
- Sources: [GeM listing](https://org.gem.gov.in/cart/cart_global/directBuy/1049395), [IndiaMART](https://m.indiamart.com/frontlinesystemsandsolutions/home-inverter.html)

### Livguard LGS1100i (inverter)
- Specs: 900 VA, 765-780 W (varies slightly by listing), 12 V, 85-265V AC input
  range, 3-year warranty per Livguard's own site.
- Price: unusually wide spread, ₹5,200 (Flipkart) to ₹9,999 (Smartprix, whose
  page's "last updated" date looked ~6 months stale at research time). Marked
  `verificationStatus: "pending"` rather than "verified" because of this —
  re-check before quoting.
- Sources: [livguard.com](https://www.livguard.com/product/lgs1100i), [Smartprix](https://www.smartprix.com/inverters/livguard-brand)

### Exide InvaMaster IMTT1500 (battery)
- Specs: 150 Ah, 12 V, tall tubular, 60-month warranty, 22.2 L electrolyte,
  32 kg dry / 56 kg wet weight — consistent across sources.
- Price: ₹13,773-₹15,900.
- Sources: [Flipkart](https://flipkart.com/exide-imtt1500-150ah-tall-tubular-battery-60-month-warranty-inverter/p/itm8d3f47c07c2f7), [GeM listing](https://org.gem.gov.in/cart/cart_global/directBuy/1052283)

### Amaron Current AR150TT54 (battery)
- The exact model number given at project kickoff (AAM-CR-INAK00150HTCR)
  couldn't be found anywhere — this is the closest real, currently-listed
  150Ah Amaron tubular battery, used instead.
- Specs: 150 Ah, 12 V, tall tubular, 54-month warranty, 270-minute backup at
  rated load.
- Price: ₹12,800-₹15,499.
- Sources: [Flipkart](https://flipkart.com/amaron-aam-cr-ar150tt54-tubular-inverter-battery/p/itmc0c732fbc7293), [StoreKing](https://stores.storeking.in/product/F325925/amaron-current-ar150tt54-tall-tubular-inverter-battery-150ah-6a521b27e102519bbb38f28b)

### Luminous Inverlast ILTT18060 PRO (battery)
- Specs: 150 Ah, 12 V, tall tubular, 60-month warranty (36 free + 24 pro-rata),
  54.4 kg wet weight.
- Price: ₹13,900-₹18,900 — note the official Luminous site's related
  ILTT 18060 PRO listing price (₹15,699) sits in the middle of this range.
- Sources: [Luminous (official)](https://solutions.luminousindia.com/batteries/inverlast-iltt-18060-pro), [GeM listing](https://org.gem.gov.in/cart/cart_global/directBuy/533091)

### Livguard Invertuff IT1584TT (battery)
- Specs confirmed from Livguard's own product page: 150 Ah, tall tubular,
  505×188×410mm, 60+24 month warranty, recommended for 750-1050 VA inverters.
- **No reliable price found anywhere** — nearby model numbers (IT1560STT,
  IT1560STJ) had prices, but this exact model didn't. Left `sellingPrice`
  unset and `verificationStatus: "pending"` with a note — do not quote a
  price for this one without calling a dealer first.
- Source: [livguard.com](https://www.livguard.com/product/it1584tt)

## Re-running the seed

`cd backend && node src/scripts/seedProducts.js` — upserts by brand+modelName,
safe to re-run. Requires `MONGODB_URI` set in `backend/.env` (same as every
other Phase 3+ script).
