import mongoose from "mongoose";

/**
 * One outstanding (or recently-resolved) OTP challenge. `identifier` is the
 * email address or mobile number the code was sent to. Only one challenge
 * should be "live" at a time per (identifier, purpose) — otpService
 * invalidates any earlier unconsumed one before creating a new one, so an
 * old code can never still be accepted after a resend.
 *
 * `codeHash` is the bcrypt hash of the 6-digit code — the raw code is never
 * stored. `attempts` counts failed verification tries and is capped in
 * otpService to slow down brute-forcing a 6-digit space.
 */
const otpChallengeSchema = new mongoose.Schema(
  {
    identifier: { type: String, required: true, trim: true, lowercase: true },
    channel: { type: String, enum: ["email", "mobile"], required: true },
    purpose: {
      type: String,
      enum: ["verify_email", "verify_mobile", "checkout_payment"],
      required: true,
    },
    codeHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    attempts: { type: Number, default: 0 },
    consumedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

otpChallengeSchema.index({ identifier: 1, purpose: 1 });
// MongoDB TTL index: Mongo itself deletes documents some time after
// expiresAt, so stale/consumed challenges don't pile up forever.
otpChallengeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 });

export const OtpChallenge = mongoose.model("OtpChallenge", otpChallengeSchema);
