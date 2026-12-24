import mongoose from "mongoose";

/**
 * A registered user — customer, admin, or delivery staff (Phase 10 adds more
 * delivery-specific fields on top of this). The password is never stored in
 * plain text: only `passwordHash`, produced by authService.hashPassword().
 *
 * emailVerified/mobileVerified default to false and stay false until Phase 4's
 * OTP flow (or, for email, a trusted Google token) marks them true — they are
 * NOT set true just because a user typed an email/mobile at registration.
 *
 * `passwordHash` and `mobile` are optional at the schema level because a
 * brand-new Google Sign-In account has neither yet (no password is ever set,
 * and Google doesn't reliably supply a phone number) — authService enforces
 * that a user has at least one of passwordHash/googleId, and the Google auth
 * flow requires a verified mobile before `active` can become true.
 *
 * `active` is the single flag the rest of the app should check to decide
 * whether an account is usable — it only becomes true once every required
 * verification for that account's sign-up path is complete.
 */
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    mobile: {
      type: String,
      trim: true,
      default: undefined, // undefined (not null) so `sparse` allows many docs without one
      unique: true,
      sparse: true,
    },
    passwordHash: { type: String, default: undefined },
    googleId: {
      type: String,
      default: undefined,
      unique: true,
      sparse: true,
    },
    role: {
      type: String,
      enum: ["customer", "admin", "delivery"],
      default: "customer",
    },
    emailVerified: { type: Boolean, default: false },
    mobileVerified: { type: Boolean, default: false },
    active: { type: Boolean, default: false },

    // Phase 6: persists across devices/sessions, unlike the cart (which is
    // deliberately browser-local so guests can shop without an account —
    // see ARCHITECTURE.md §6d). Stores Product _ids, not copies of product
    // data, so it always reflects the current catalogue.
    wishlist: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }], default: [] },
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);
