import mongoose from "mongoose";

/**
 * A singleton document — there is only ever one of these, found with
 * BusinessSettings.findOne() rather than looked up by id. This is what the
 * delivery-pricing env vars (DELIVERY_BASE_FEE etc.) have pointed to since
 * Phase 7's docs promised: "these pricing numbers are placeholders... move
 * to an admin-editable BusinessSettings model in Phase 9." businessSettingsService
 * creates it on first read, seeded from whatever those env vars held then.
 */
const businessSettingsSchema = new mongoose.Schema(
  {
    deliveryBaseFee: { type: Number, required: true },
    deliveryPerKmFee: { type: Number, required: true },
    deliveryFreeKm: { type: Number, required: true },
    deliveryMaxServiceKm: { type: Number, required: true },
  },
  { timestamps: true }
);

export const BusinessSettings = mongoose.model("BusinessSettings", businessSettingsSchema);
