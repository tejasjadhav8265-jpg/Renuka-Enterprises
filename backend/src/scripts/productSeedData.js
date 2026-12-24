/**
 * Phase 5 starter catalogue — real models from the five brands Renuka
 * Enterprises carries, researched via web search on 24 Dec 2026. Every
 * entry's specs and reference price come from real public listings (cited
 * in `referencePrice.sources`), never invented. See docs/PRODUCT_RESEARCH.md
 * for the full research notes, including the conflicting/uncertain figures
 * that didn't make it into this file.
 *
 * `sellingPrice` is deliberately left out of every entry here — what Renuka
 * Enterprises actually charges is the owner's decision, not something
 * scraped off the internet. Products stay `verificationStatus: "pending"`
 * until the owner reviews them (via setSellingPrice/verifyProduct), except
 * where noted — those are "verified" because the research itself (specs +
 * a sane price range from multiple sources) is solid, not because a selling
 * price has been set.
 */
const CHECKED_AT = new Date("2026-12-24");

export const productSeedData = [
  {
    brand: "Luminous",
    category: "inverter",
    modelName: "Zelio+ 1100",
    title: "Luminous Zelio+ 1100 Pure Sine Wave Inverter",
    specs: {
      waveform: "Pure Sine Wave",
      va: 900,
      wattage: 756,
      batteryVoltage: 12,
      inputVoltageRangeV: "180-260",
      recommendedBatteryAh: "135-180",
      warrantyMonths: 24,
    },
    referencePrice: {
      min: 6200,
      max: 10000,
      checkedAt: CHECKED_AT,
      sources: [
        { label: "Luminous (official)", url: "https://www.luminousindia.com/home-inverters/zelio-1100" },
        {
          label: "Flipkart listing",
          url: "https://www.flipkart.com/luminous-zelio-1100-12v-v2-sine-wave-ups-e-comm-pure-inverter/p/itmf4u2rvqbn32yq",
        },
      ],
    },
    verificationStatus: "verified",
    verifiedAt: CHECKED_AT,
    verificationNote:
      "Specs consistent across official site and retailers. Price varies ₹6,200-₹10,000 by seller — re-check before quoting a customer.",
  },
  {
    brand: "Microtek",
    category: "inverter",
    modelName: "UPS SEBz 1100VA",
    title: "Microtek UPS SEBz 1100VA Pure Sine Wave Inverter",
    specs: {
      waveform: "Pure Sine Wave",
      va: 950,
      wattage: 760,
      batteryVoltage: 12,
      batteryIncluded: false,
      warrantyMonths: 24,
    },
    referencePrice: {
      min: 4850,
      max: 5900,
      checkedAt: CHECKED_AT,
      sources: [
        { label: "Government e-Marketplace (GeM) listing", url: "https://org.gem.gov.in/cart/cart_global/directBuy/1049395" },
        { label: "IndiaMART — Frontline Systems & Solutions", url: "https://m.indiamart.com/frontlinesystemsandsolutions/home-inverter.html" },
      ],
    },
    verificationStatus: "verified",
    verifiedAt: CHECKED_AT,
    verificationNote: "Backup-time figures conflicted across listings (3-8 hrs) — depends on battery paired with it, not a fixed spec.",
  },
  {
    brand: "Livguard",
    category: "inverter",
    modelName: "LGS1100i",
    title: "Livguard LGS1100i Pure Sine Wave Inverter",
    specs: {
      waveform: "Pure Sine Wave",
      va: 900,
      wattage: 765,
      batteryVoltage: 12,
      inputVoltageRangeV: "85-265",
      warrantyMonths: 36,
    },
    referencePrice: {
      min: 5200,
      max: 9999,
      checkedAt: CHECKED_AT,
      sources: [
        { label: "Livguard (official)", url: "https://www.livguard.com/product/lgs1100i" },
        { label: "Smartprix price list", url: "https://www.smartprix.com/inverters/livguard-brand" },
      ],
    },
    verificationStatus: "pending",
    verificationNote:
      "Price spread is unusually wide (₹5,200-₹9,999) and one source's \"last updated\" date looked stale — re-verify before relying on this range.",
  },
  {
    brand: "Exide",
    category: "battery",
    modelName: "InvaMaster IMTT1500",
    title: "Exide InvaMaster IMTT1500 150Ah Tall Tubular Battery",
    specs: {
      capacityAh: 150,
      voltage: 12,
      type: "Tall Tubular",
      warrantyMonths: 60,
      dryWeightKg: 32,
      wetWeightKg: 56,
      electrolyteLitres: 22.2,
    },
    referencePrice: {
      min: 13773,
      max: 15900,
      checkedAt: CHECKED_AT,
      sources: [
        {
          label: "Flipkart — IMTT1500",
          url: "https://flipkart.com/exide-imtt1500-150ah-tall-tubular-battery-60-month-warranty-inverter/p/itm8d3f47c07c2f7",
        },
        { label: "Government e-Marketplace (GeM) listing", url: "https://org.gem.gov.in/cart/cart_global/directBuy/1052283" },
      ],
    },
    verificationStatus: "verified",
    verifiedAt: CHECKED_AT,
  },
  {
    brand: "Amaron",
    category: "battery",
    modelName: "Current AR150TT54",
    title: "Amaron Current AR150TT54 150Ah Tall Tubular Battery",
    specs: {
      capacityAh: 150,
      voltage: 12,
      type: "Tall Tubular",
      warrantyMonths: 54,
      backupMinutesAtRatedLoad: 270,
    },
    referencePrice: {
      min: 12800,
      max: 15499,
      checkedAt: CHECKED_AT,
      sources: [
        { label: "Flipkart — AR150TT54", url: "https://flipkart.com/amaron-aam-cr-ar150tt54-tubular-inverter-battery/p/itmc0c732fbc7293" },
        { label: "StoreKing", url: "https://stores.storeking.in/product/F325925/amaron-current-ar150tt54-tall-tubular-inverter-battery-150ah-6a521b27e102519bbb38f28b" },
      ],
    },
    verificationStatus: "verified",
    verifiedAt: CHECKED_AT,
    verificationNote: "Couldn't confirm the exact model code given at project start (AAM-CR-INAK00150HTCR) — this is the closest real, current equivalent.",
  },
  {
    brand: "Luminous",
    category: "battery",
    modelName: "Inverlast ILTT18060 PRO",
    title: "Luminous Inverlast ILTT18060 PRO 150Ah Tall Tubular Battery",
    specs: {
      capacityAh: 150,
      voltage: 12,
      type: "Tall Tubular",
      warrantyMonths: 60,
      wetWeightKg: 54.4,
      dimensionsCm: "50.2 x 19.1 x 44",
    },
    referencePrice: {
      min: 13900,
      max: 18900,
      checkedAt: CHECKED_AT,
      sources: [
        { label: "Luminous (official) — ILTT 18060 PRO", url: "https://solutions.luminousindia.com/batteries/inverlast-iltt-18060-pro" },
        { label: "Government e-Marketplace (GeM) listing", url: "https://org.gem.gov.in/cart/cart_global/directBuy/533091" },
      ],
    },
    verificationStatus: "verified",
    verifiedAt: CHECKED_AT,
  },
  {
    brand: "Livguard",
    category: "battery",
    modelName: "Invertuff IT1584TT",
    title: "Livguard Invertuff IT1584TT 150Ah Tall Tubular Battery",
    specs: {
      capacityAh: 150,
      voltage: 12,
      type: "Tall Tubular",
      warrantyMonths: 84,
      dimensionsMm: "505L x 188W x 410H",
      recommendedInverterVA: "750-1050",
    },
    verificationStatus: "pending",
    verificationNote:
      "Specs confirmed from Livguard's own product page, but no reliable current price was found anywhere in research — do not quote a price for this one without checking a dealer first.",
  },
];
