import mongoose from "mongoose";

/**
 * A registered user — customer, admin, or delivery staff (Phase 10 adds more
 * delivery-specific fields on top of this). The password is never stored in
 * plain text: only `passwordHash`, produced by authService.hashPassword().
 *
 * emailVerified/mobileVerified default to false and stay false until Phase 4's
 * OTP flow marks them true — they are NOT set true just because a user typed
 * an email/mobile at registration.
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
      required: true,
      unique: true,
      trim: true,
    },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["customer", "admin", "delivery"],
      default: "customer",
    },
    emailVerified: { type: Boolean, default: false },
    mobileVerified: { type: Boolean, default: false },
    googleId: { type: String, default: null }, // wired up in Phase 4
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);
