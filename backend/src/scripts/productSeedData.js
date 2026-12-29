/**
 * Phase 13 catalogue replacement — the owner sent real marketplace listing
 * screenshots (IndiaMART, Amazon, Microtek's own site) for specific Exide
 * battery and Microtek inverter models, and asked to replace the whole
 * catalogue with just these two brands. Every entry's specs and reference
 * price trace to either that owner-provided screenshot or a follow-up web
 * search cross-check — never invented. Where only a VA-range marketing
 * banner was given with no specific model/price (Luxe, Smart Hybrid), the
 * owner asked to research a concrete current model to represent that line
 * rather than leave it vague.
 *
 * `sellingPrice` is deliberately left out of every entry — see Product.js's
 * own comment for why. Products stay `verificationStatus: "pending"` until
 * cross-checked against an independent second source; "verified" means two
 * or more independent listings agreed on the core specs.
 *
 * NOTE: `seedProducts.js` now *deletes* any product not in this file (see
 * that script's own comment) — this file is the single source of truth for
 * the whole catalogue, not an additive list.
 */
const CHECKED_AT = new Date("2026-12-29");

export const productSeedData = [
  {
    brand: "Exide",
    category: "battery",
    modelName: "SF Sonic Pro Tubular+ FSP0-TT60S200",
    title: "Exide SF Sonic Pro Tubular+ 200Ah Tall Tubular Inverter Battery",
    specs: {
      capacityAh: 200,
      voltage: 12,
      type: "Tall Tubular",
      warrantyMonths: 60,
      dimensionsCm: "53.5 x 21.5 x 48",
      wetWeightKg: 59,
    },
    referencePrice: {
      min: 17500,
      max: 18199,
      checkedAt: CHECKED_AT,
      sources: [
        { label: "Owner-provided IndiaMART listing screenshot (SF Sonic 200Ah)" },
        {
          label: "Moglix — SF Sonic Pro Tubular+ FSP0-TT60S200",
          url: "https://www.moglix.com/sf-sonic-pro-tubular-200ah-tall-tubular-inverter-battery-fsp0-tt60s200/mp/msnvk13gjy2891",
        },
      ],
    },
    verificationStatus: "verified",
    verifiedAt: CHECKED_AT,
    verificationNote:
      "Specs (200Ah, Tubular, 60-month warranty) and price (₹17,500-₹18,199) agree across the owner's listing and an independent retailer — re-check before quoting a customer, as with every battery here.",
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
      dimensionsCm: "51.5 x 19.5 x 46.8",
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
        { label: "Owner-provided Amazon listing screenshot (dimensions/weight)" },
      ],
    },
    verificationStatus: "verified",
    verifiedAt: CHECKED_AT,
    verificationNote:
      "Weight conflicts slightly by source (56kg wet weight from the original Flipkart/GeM research vs. 58kg \"item weight\" on the owner's Amazon screenshot) — likely net vs. gross/shipping weight, not a different battery. Kept the original wetWeightKg; flagging the discrepancy rather than silently picking one.",
  },
  {
    brand: "Exide",
    category: "battery",
    modelName: "EL150L",
    title: "Exide EL150L 150Ah Tubular Inverter Battery",
    specs: {
      capacityAh: 150,
      voltage: 12,
      type: "Tubular",
      warrantyMonths: 36,
      dimensionsCm: "50.2 x 19.1 x 44",
      wetWeightKg: 56,
      color: "Yellow",
    },
    referencePrice: {
      min: 13800,
      max: 14170,
      checkedAt: CHECKED_AT,
      sources: [
        { label: "Owner-provided IndiaMART listing screenshot (EL150L)" },
        {
          label: "Government e-Marketplace (GeM) — EXIDE TUBULAR 12V 150AH EL-150L",
          url: "https://org.gem.gov.in/cart/cart_global/directBuy/1141043",
        },
      ],
    },
    verificationStatus: "verified",
    verifiedAt: CHECKED_AT,
    verificationNote:
      "Other retailers list this same model from ₹8,800 to ₹14,170 — a wide spread even for this one model code, so treat the owner's ₹13,800 as a starting point, not a locked price.",
  },
  {
    brand: "Microtek",
    category: "inverter",
    modelName: "Heavy Duty UPS 1550-vTURBO",
    title: "Microtek Heavy Duty UPS 1550-vTURBO 1250VA Pure Sine Wave Inverter",
    specs: {
      waveform: "Pure Sine Wave",
      va: 1250,
      wattage: 1000,
      batteryVoltage: 12,
      warrantyMonths: 36,
      features: ["In-built MCB", "In-built bypass switch", "Charges even at low mains voltage"],
    },
    referencePrice: {
      min: 7500,
      max: 10690,
      currency: "INR",
      checkedAt: CHECKED_AT,
      sources: [
        { label: "Owner-provided retailer listing screenshot (₹7,500, 30% off ₹10,690 MRP)" },
        {
          label: "Microtek (official) — Heavy Duty UPS 1550-vTURBO 12V 1250VA",
          url: "https://www.microtek.in/product/power-backup-solutions/best-inverter-for-home-india/listing/heavy-duty-pure-sine-wave-1550-vturbo-1250-va12v-inverter",
        },
      ],
    },
    verificationStatus: "verified",
    verifiedAt: CHECKED_AT,
    verificationNote:
      "₹7,500 is the owner's screenshot's discounted/special price, not the ₹10,690 MRP — both are kept as the range. This is the older vTURBO 1550 (fixed ~12A charging, no lithium support) — see the separate \"Heavy Duty vTURBO NEW 1550\" entry below for Microtek's newer model in the same VA class, which the owner confirmed is a genuinely different product, not just different branding of this one.",
  },
  {
    brand: "Microtek",
    category: "inverter",
    modelName: "Heavy Duty vTURBO NEW 1550",
    title: "Microtek Next-Gen Heavy Duty vTURBO NEW 1550 1250VA Pure Sine Wave Inverter",
    specs: {
      waveform: "Pure Sine Wave or Digital Pure Wave (selectable)",
      va: 1250,
      wattage: 1000,
      batteryVoltage: 12,
      batterySupport: "Tubular, SMF, Flat Plate, or Lithium (LiFePO4)",
      chargingCurrentAmps: "Selectable: 10/12/15/20",
      warrantyMonths: 36,
    },
    referencePrice: {
      min: 26340,
      max: 28106,
      currency: "INR",
      checkedAt: CHECKED_AT,
      sources: [
        {
          label: "Amazon — Microtek Heavy Duty vTURBO NEW 1550 + 12.8V 100Ah LiFePO4 battery (combo)",
          url: "https://www.amazon.in/Microtek-vTURBO-Inverter-LiFePO4-Battery/dp/B0GKPS1JCR",
        },
      ],
    },
    verificationStatus: "pending",
    verificationNote:
      "The owner confirmed this is a distinct, newer model from the plain \"Heavy Duty UPS 1550-vTURBO\" above — same 1250VA/1000W rating, but selectable charging current (10/12/15/20A vs. the older unit's fixed ~12A) and added lithium (LiFePO4) battery support. IMPORTANT: the only price found is for an inverter+100Ah-LiFePO4-battery BUNDLE (₹26,340-₹28,106), not the inverter alone — no standalone inverter-only listing was found. Do not quote this referencePrice as \"the inverter's price\" without re-checking; it may include a battery worth more than the inverter itself.",
  },
  {
    brand: "Microtek",
    category: "inverter",
    modelName: "Energy Saver Digital UPS Model 825",
    title: "Microtek Energy Saver Digital UPS Model 825 (12V)",
    specs: {
      batteryVoltage: 12,
      inputVoltageRangeV: "100-300",
      weightKg: 7.4,
      dimensionsCm: "34.4 x 39 x 20.7",
      batterySlideSelector: ["Local", "Flat", "Tubular"],
    },
    referencePrice: {
      min: 4950,
      max: 6890,
      currency: "INR",
      checkedAt: CHECKED_AT,
      sources: [
        { label: "Owner-provided Amazon listing screenshot (₹4,950, 28% off ₹6,890 MRP)" },
        {
          label: "Microtek (official) — Energy Saver Digital UPS Model 825 (12V) DG",
          url: "https://www.microtek.in/product/power-backup-solutions/home-inverters/listing/energy-saver-digital-ups-model-825-12v-dg",
        },
      ],
    },
    verificationStatus: "pending",
    verificationNote:
      "Model and most specs confirmed on Microtek's own site, but its warranty period isn't listed there or anywhere else found — don't quote a warranty for this one until confirmed with a dealer.",
  },
  {
    brand: "Microtek",
    category: "inverter",
    modelName: "Luxe 1400 MTK19C1K4S",
    title: "Microtek Luxe 1400 Pure Sine Wave Inverter",
    specs: {
      waveform: "Pure Sine Wave",
      va: 1100,
      batteryVoltage: 12,
      warrantyMonths: 24,
      solarCompatible: true,
    },
    referencePrice: {
      min: 8039,
      max: 12960,
      currency: "INR",
      checkedAt: CHECKED_AT,
      sources: [
        {
          label: "Flipkart — Microtek Luxe 1400 / MTK19C1K4S",
          url: "https://www.flipkart.com/microtek-luxe-1400-pure-sine-wave-inverter/p/itm2c232f0568d07",
        },
        {
          label: "Microtek (official) — Luxe Wi-Fi 1400 12SW (pricier Wi-Fi variant, same base line)",
          url: "https://microtek.in/product/power-backup-solutions/home-inverters/listing/luxe-wifi-1400-12sw",
        },
      ],
    },
    verificationStatus: "pending",
    verificationNote:
      "The owner's screenshot was a marketing banner for the whole \"Luxe\" line (800-1650VA), not one specific model/price — this entry represents it with the mid-range Luxe 1400 (1100VA), researched separately since no specific price was given. Price sources conflict by date and some may be stale; re-check before quoting. Re-verify VA and price with a current Microtek dealer before this product goes live.",
  },
  {
    brand: "Microtek",
    category: "inverter",
    modelName: "Smart Hybrid Model 1275 MTKEC11S",
    title: "Microtek Smart Hybrid Digital UPS Model 1275 (1125VA, 12V)",
    specs: {
      waveform: "Pure Sine Wave",
      va: 1125,
      batteryVoltage: 12,
      solarCompatible: true,
    },
    referencePrice: {
      min: 6599,
      max: 7320,
      currency: "INR",
      checkedAt: CHECKED_AT,
      sources: [
        {
          label: "Flipkart — Microtek MTKEC11S UPS Smart Hybrid 1275 12V",
          url: "https://www.flipkart.com/microtek-mtkec11s-ups-smart-hybrid-1275-12v-pure-sine-wave-inverter/p/itm2eb75e2efe95b",
        },
        {
          label: "Industrybuying — Microtek Smart Hybrid Digital & Sine Wave Inverter",
          url: "https://www.industrybuying.com/microtek-FAM135135/",
        },
      ],
    },
    verificationStatus: "pending",
    verificationNote:
      "The owner's screenshot was a marketing banner for the whole \"Smart Hybrid\" line (725-1650VA), not one specific model/price — this entry represents it with the mid-range Model 1275 (1125VA), researched separately since no specific price was given. Model naming for this line is inconsistent across retailers (1275 vs. 1875 vs. 1075 all appear for different VA ratings) — re-verify the exact model and price with a current Microtek dealer before this product goes live.",
  },
];
