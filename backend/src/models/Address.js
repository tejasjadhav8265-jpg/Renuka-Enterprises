import mongoose from "mongoose";

/**
 * A saved delivery address for a user. `lat`/`lng` are filled in by
 * addressService via Google's Geocoding API when the address is created or
 * its text fields change — they're what deliveryService actually uses to
 * calculate a driving distance, not the text fields themselves.
 */
const addressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    label: { type: String, trim: true, default: "Home" },
    line1: { type: String, required: true, trim: true },
    line2: { type: String, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, trim: true },
    lat: { type: Number },
    lng: { type: Number },
    // "precise" = geocoded from the street/locality itself; "approximate" =
    // that locality wasn't found in the map data, so this fell back to a
    // city/PIN-code-level location (osmProvider only — see its comments).
    // Shown to the owner rather than hidden, since it affects how much to
    // trust that address's delivery-distance estimate.
    locationPrecision: { type: String, enum: ["precise", "approximate"], default: "precise" },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

addressSchema.index({ user: 1 });

export const Address = mongoose.model("Address", addressSchema);
