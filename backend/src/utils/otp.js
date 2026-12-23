import crypto from "node:crypto";
import bcrypt from "bcryptjs";

const OTP_SALT_ROUNDS = 10; // faster than password's 12 — OTPs are short-lived and rate-limited
const OTP_LENGTH = 6;

/**
 * Generates a random numeric OTP as a zero-padded string (e.g. "042817").
 * Uses crypto.randomInt, not Math.random() — Math.random() is not
 * cryptographically secure and its output can be predicted, which matters
 * here since guessing this code is exactly what an attacker would try.
 */
export function generateOtp() {
  const max = 10 ** OTP_LENGTH;
  const n = crypto.randomInt(0, max);
  return String(n).padStart(OTP_LENGTH, "0");
}

/** Hashes an OTP the same way passwords are hashed — never store the raw code. */
export async function hashOtp(code) {
  return bcrypt.hash(code, OTP_SALT_ROUNDS);
}

/** Compares a submitted code against its stored hash. */
export async function verifyOtp(code, codeHash) {
  return bcrypt.compare(code, codeHash);
}
