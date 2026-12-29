# Product Research Notes

Research dates: **24 December 2026** (original Phase 5 catalogue) and
**29 December 2026** (Phase 13 catalogue replacement, below). This file exists so
every price and spec in the seeded catalogue (`backend/src/scripts/productSeedData.js`)
can be traced back to a real source — per the project's "never fabricate product
data" rule. If a price looks wrong later, check here first to see what it was
based on and when, then re-verify online before trusting it.

## Phase 13: catalogue replaced

The owner sent real marketplace listing screenshots (IndiaMART, Amazon, and
Microtek's own site) for specific Exide battery and Microtek inverter models, and
asked to replace the entire starter catalogue with these — dropping the original
Luminous, Livguard, and Amaron entries from Phase 5 (their research notes are kept
further down this file for history, but those products are no longer seeded).

`backend/src/scripts/seedProducts.js` changed behavior at the same time: it now
**deletes** any product whose brand+modelName pair isn't in `productSeedData.js`,
instead of only ever inserting/updating. `productSeedData.js` is now the single
source of truth for the *whole* catalogue, not an additive list — see that
script's own comment.

## Two prices, two very different meanings

- **`referencePrice`** — what online research found. For context only. Never
  show this to a customer as "the price."
- **`sellingPrice`** — what Renuka Enterprises actually charges. Only the
  business owner can set this correctly (based on his own purchase cost and
  margin), so every seeded product leaves it `null`. The admin dashboard
  (Phase 9) is the normal way to set/change it; `PATCH /api/products/:id/price`
  (admin-only) does it directly, with the change recorded in `priceHistory`.

## Current catalogue (Phase 13) — 3 Exide batteries + 4 Microtek inverters

### Exide SF Sonic Pro Tubular+ FSP0-TT60S200 (battery)
- Specs: 200 Ah, 12 V, tall tubular, 60-month warranty, 53.5×21.5×48 cm, 59 kg.
- Price: owner's listing showed ₹17,500; an independent Moglix listing for the
  same model code showed ₹18,199 — both kept as the range.
- Sources: owner-provided IndiaMART screenshot, [Moglix](https://www.moglix.com/sf-sonic-pro-tubular-200ah-tall-tubular-inverter-battery-fsp0-tt60s200/mp/msnvk13gjy2891)

### Exide InvaMaster IMTT1500 (battery)
- Carried over from Phase 5 — see its original notes below. Added dimensions
  (51.5×19.5×46.8 cm) from a new owner-provided Amazon screenshot, which also
  showed 58 kg "item weight" vs. the original 56 kg wet weight — likely
  gross/shipping vs. net weight from different sources, not a different
  battery, but flagged rather than silently picked.

### Exide EL150L (battery)
- Specs: 150 Ah, 12 V, tubular, 36-month warranty, 50.2×19.1×44 cm, 56 kg, yellow.
- Price: owner's listing showed ₹13,800; a Government e-Marketplace listing for
  the same model code showed ₹14,170. Other retailers list this same model
  anywhere from ₹8,800 to ₹14,170 — an unusually wide spread even for one exact
  model code, so treat ₹13,800 as a starting point, not a locked price.
- Sources: owner-provided IndiaMART screenshot, [GeM listing](https://org.gem.gov.in/cart/cart_global/directBuy/1141043)

### Microtek Heavy Duty UPS 1550-vTURBO (inverter) — the older model
- Specs: 1250 VA, 1000 W, 12 V, pure sine wave, 36-month warranty, in-built MCB
  and bypass switch, charges even at low mains voltage, fixed ~12A charging
  current, no lithium battery support.
- Price: owner's listing showed ₹7,500 (a 30% discount off ₹10,690 MRP) — both
  kept as the range.
- Initially thought this might be the same product as the "Next-Gen Heavy Duty"
  banner the owner also sent — the owner corrected this: they're closely
  related but genuinely different models (see the comparison table in the next
  entry). Confirmed as a genuine current Microtek product on their own site.
- Sources: owner-provided retailer screenshot, [Microtek (official)](https://www.microtek.in/product/power-backup-solutions/best-inverter-for-home-india/listing/heavy-duty-pure-sine-wave-1550-vturbo-1250-va12v-inverter)

### Microtek Heavy Duty vTURBO NEW 1550 (inverter) — the newer "Next-Gen" model
- The owner's "Next-Gen Heavy Duty" banner screenshot had no specific price, and
  this model is distinct from the one above — the owner supplied this
  comparison directly:

  | Feature | 1550-vTURBO (older) | vTURBO NEW 1550 (Next-Gen) |
  |---|---|---|
  | Capacity | 1250VA / 1000W | 1250VA / 1000W |
  | Waveform | Pure Sine Wave | Pure Sine Wave or Digital Pure Wave |
  | Battery | 12V, Tubular/SMF/Flat Plate | 12V + Lithium support |
  | Charging current | Fixed (~12A) | Selectable: 10A/12A/15A/20A |
  | Warranty | 2-3 years | 3 years |

- **Important pricing caveat**: the only listing found for this exact model
  (Amazon) sells it bundled with a 12.8V 100Ah LiFePO4 battery for
  ₹26,340-₹28,106 (36% off a ₹42,000 MRP) — no standalone inverter-only price
  was found anywhere. Don't quote this range as "the inverter's price" without
  re-checking; the battery in that bundle is likely worth more than the
  inverter itself.
- `verificationStatus: "pending"` for this reason — confirm a standalone price
  with a dealer before this product goes live with a selling price.
- Source: [Amazon (combo listing)](https://www.amazon.in/Microtek-vTURBO-Inverter-LiFePO4-Battery/dp/B0GKPS1JCR)

### Microtek Energy Saver Digital UPS Model 825 (inverter)
- Specs: 12 V, 100-300V input range, 7.4 kg, 34.4×39×20.7 cm, battery-type
  slide selector (Local/Flat/Tubular).
- Price: owner's listing showed ₹4,950 (a 28% discount off ₹6,890 MRP).
- Model and most specs confirmed on Microtek's own site, but its warranty
  period isn't listed there or anywhere else found — `verificationStatus:
  "pending"` until that's confirmed with a dealer.
- Sources: owner-provided Amazon screenshot, [Microtek (official)](https://www.microtek.in/product/power-backup-solutions/home-inverters/listing/energy-saver-digital-ups-model-825-12v-dg)

### Microtek Luxe 1400 / MTK19C1K4S (inverter)
- The owner's screenshot for this one was a marketing banner for Microtek's
  whole "Luxe" line (800-1650 VA), not a specific model or price — researched
  separately to represent it with a concrete current model instead of leaving
  it vague.
- Specs: 1100 VA, 12 V, pure sine wave, 24-month warranty, solar compatible.
- Price: conflicting figures by source and date (₹8,039-₹12,960, the higher
  figure being a pricier Wi-Fi variant of the same base line) — some sources
  looked stale. `verificationStatus: "pending"`; re-verify VA and price with a
  current Microtek dealer before this product goes live.
- Sources: [Flipkart](https://www.flipkart.com/microtek-luxe-1400-pure-sine-wave-inverter/p/itm2c232f0568d07), [Microtek (official, Wi-Fi variant)](https://microtek.in/product/power-backup-solutions/home-inverters/listing/luxe-wifi-1400-12sw)

### Microtek Smart Hybrid Model 1275 / MTKEC11S (inverter)
- Same situation as Luxe above: the owner's screenshot was a banner for the
  whole "Smart Hybrid" line (725-1650 VA), no specific model/price given —
  researched separately.
- Specs: 1125 VA, 12 V, pure sine wave, solar compatible.
- Price: ₹6,599-₹7,320 across two sources. Model naming for this line is
  inconsistent across retailers (1275 vs. 1875 vs. 1075 all appear, for
  different VA ratings) — `verificationStatus: "pending"`; re-verify the exact
  model and price with a current Microtek dealer before this product goes live.
- Sources: [Flipkart](https://www.flipkart.com/microtek-mtkec11s-ups-smart-hybrid-1275-12v-pure-sine-wave-inverter/p/itm2eb75e2efe95b), [Industrybuying](https://www.industrybuying.com/microtek-FAM135135/)

## Original Phase 5 research (products no longer seeded, kept for history)

### Luminous Zelio+ 1100 (inverter) — removed Phase 13
- Specs confirmed consistent across the official Luminous site and multiple
  retailers: 900 VA, 756 W, pure sine wave, 12 V, recommends a 135-180 Ah battery.
- Warranty conflicted: official site says 36 months, several marketplaces say 24 —
  seeded as 24 (the more conservative, more commonly quoted figure).
- Price: official site ₹8,699-₹10,000; marketplaces ₹6,200-₹6,700. Seeded range
  ₹6,200-₹10,000.
- Sources: [luminousindia.com](https://www.luminousindia.com/home-inverters/zelio-1100), [Flipkart](https://www.flipkart.com/luminous-zelio-1100-12v-v2-sine-wave-ups-e-comm-pure-inverter/p/itmf4u2rvqbn32yq)

### Microtek UPS SEBz 1100VA (inverter) — removed Phase 13
- Specs: 950 VA rated, 760 W output, 12 V, pure sine wave, battery not included.
- Backup-time figures conflicted badly across listings (3 hrs vs 8 hrs) — this
  depends entirely on which battery is paired with it, so it's not stored as a
  fixed spec.
- Price: ₹4,850 (IndiaMART dealer) to ₹5,900 (GeM, bundled-battery listing).
- Sources: [GeM listing](https://org.gem.gov.in/cart/cart_global/directBuy/1049395), [IndiaMART](https://m.indiamart.com/frontlinesystemsandsolutions/home-inverter.html)

### Livguard LGS1100i (inverter) — removed Phase 13
- Specs: 900 VA, 765-780 W (varies slightly by listing), 12 V, 85-265V AC input
  range, 3-year warranty per Livguard's own site.
- Price: unusually wide spread, ₹5,200 (Flipkart) to ₹9,999 (Smartprix, whose
  page's "last updated" date looked ~6 months stale at research time). Marked
  `verificationStatus: "pending"` rather than "verified" because of this —
  re-check before quoting.
- Sources: [livguard.com](https://www.livguard.com/product/lgs1100i), [Smartprix](https://www.smartprix.com/inverters/livguard-brand)

### Amaron Current AR150TT54 (battery) — removed Phase 13
- The exact model number given at project kickoff (AAM-CR-INAK00150HTCR)
  couldn't be found anywhere — this is the closest real, currently-listed
  150Ah Amaron tubular battery, used instead.
- Specs: 150 Ah, 12 V, tall tubular, 54-month warranty, 270-minute backup at
  rated load.
- Price: ₹12,800-₹15,499.
- Sources: [Flipkart](https://flipkart.com/amaron-aam-cr-ar150tt54-tubular-inverter-battery/p/itmc0c732fbc7293), [StoreKing](https://stores.storeking.in/product/F325925/amaron-current-ar150tt54-tall-tubular-inverter-battery-150ah-6a521b27e102519bbb38f28b)

### Luminous Inverlast ILTT18060 PRO (battery) — removed Phase 13
- Specs: 150 Ah, 12 V, tall tubular, 60-month warranty (36 free + 24 pro-rata),
  54.4 kg wet weight.
- Price: ₹13,900-₹18,900 — note the official Luminous site's related
  ILTT 18060 PRO listing price (₹15,699) sits in the middle of this range.
- Sources: [Luminous (official)](https://solutions.luminousindia.com/batteries/inverlast-iltt-18060-pro), [GeM listing](https://org.gem.gov.in/cart/cart_global/directBuy/533091)

### Livguard Invertuff IT1584TT (battery) — removed Phase 13
- Specs confirmed from Livguard's own product page: 150 Ah, tall tubular,
  505×188×410mm, 60+24 month warranty, recommended for 750-1050 VA inverters.
- **No reliable price found anywhere** — nearby model numbers (IT1560STT,
  IT1560STJ) had prices, but this exact model didn't. Left `sellingPrice`
  unset and `verificationStatus: "pending"` with a note.
- Source: [livguard.com](https://www.livguard.com/product/it1584tt)

## Re-running the seed

`cd backend && node src/scripts/seedProducts.js` — upserts by brand+modelName,
**and now also deletes** any product not in `productSeedData.js` (see the Phase 13
note above). Safe to re-run. Requires `MONGODB_URI` set in `backend/.env` (same as
every other Phase 3+ script).
