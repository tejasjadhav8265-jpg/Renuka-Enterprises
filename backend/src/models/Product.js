import mongoose from "mongoose";

const priceSnapshotSchema = new mongoose.Schema(
  { sellingPrice: { type: Number, required: true }, changedAt: { type: Date, default: Date.now } },
  { _id: false }
);

/**
 * A catalogue item: a real inverter, battery or solar product from one of
 * the brands Renuka Enterprises carries. Two prices live on this document,
 * and they mean very different things:
 *
 * - `referencePrice` is what online research found (Flipkart/Amazon/GeM/
 *   official sites) at the time listed in `checkedAt` — for context only,
 *   never shown to a customer as "the price". Real listings for the same
 *   model varied by thousands of rupees depending on seller and date, so
 *   this is a min/max range with sources, not one fabricated number.
 * - `sellingPrice` is what Renuka Enterprises actually charges. Nobody but
 *   the business owner can set this correctly, so it starts `null` and
 *   stays null until deliberately set (via the admin API, or the seed
 *   script if the owner supplies a figure) — never derived or guessed from
 *   referencePrice. Phase 6's "add to cart" requires a non-null
 *   sellingPrice; Phase 9 gives the owner a UI to edit it.
 *
 * `specs` is intentionally a free-form object: an inverter's specs (VA
 * rating, waveform, input voltage range) and a battery's (Ah capacity,
 * dimensions, electrolyte volume) share almost nothing, and a rigid schema
 * would force fake fields on one category or the other.
 */
const productSchema = new mongoose.Schema(
  {
    brand: { type: String, required: true, trim: true },
    category: { type: String, enum: ["inverter", "battery", "solar"], required: true },
    modelName: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },

    specs: { type: mongoose.Schema.Types.Mixed, default: {} },

    referencePrice: {
      min: Number,
      max: Number,
      currency: { type: String, default: "INR" },
      checkedAt: Date,
      sources: [{ label: String, url: String }],
    },

    sellingPrice: { type: Number, default: null },
    priceHistory: { type: [priceSnapshotSchema], default: [] },

    // null = stock not tracked for this product (the default, and what every
    // product seeded before Phase 9 has) — checkout treats that as "always
    // available," same as before this field existed. Once the owner sets an
    // actual number here, orderService starts enforcing it. There's no
    // automatic decrement on order/payment: a small shop's stock changes
    // from in-person sales too, so the owner updates this number directly
    // from what's really on the shelf, same as any other admin-edited field.
    stockQuantity: { type: Number, default: null },

    verificationStatus: {
      type: String,
      enum: ["pending", "verified", "needs_update"],
      default: "pending",
    },
    verifiedAt: Date,
    verificationNote: { type: String, trim: true },

    // Whether this shows up in the public catalogue at all (Phase 6).
    // Separate from verificationStatus: a product can be verified but
    // temporarily out of stock/discontinued, so hidden without being
    // re-researched from scratch.
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.index({ brand: 1, category: 1 });

export const Product = mongoose.model("Product", productSchema);
