import { OtpChallenge } from "../models/OtpChallenge.js";
import { generateOtp, hashOtp, verifyOtp as compareOtp } from "../utils/otp.js";
import { sendEmail, sendSms } from "./notifications/notificationService.js";

export class OtpError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "OtpError";
    this.statusCode = statusCode;
  }
}

const EXPIRY_MS = Number(process.env.OTP_EXPIRY_MINUTES || 10) * 60 * 1000;
const RESEND_COOLDOWN_MS = Number(process.env.OTP_RESEND_COOLDOWN_SECONDS || 60) * 1000;
const MAX_ATTEMPTS = Number(process.env.OTP_MAX_ATTEMPTS || 5);
const MAX_SENDS_PER_HOUR = Number(process.env.OTP_MAX_SENDS_PER_HOUR || 5);

function normalizeIdentifier(identifier, channel) {
  return channel === "email" ? identifier.trim().toLowerCase() : identifier.trim();
}

/**
 * Generates a fresh OTP, stores its hash, invalidates any earlier unconsumed
 * code for the same (identifier, purpose), and sends it — enforcing a
 * resend cooldown and an hourly send cap so this can't be used to spam a
 * stranger's inbox/phone or run up an SMS bill.
 */
export async function requestOtp({ identifier, channel, purpose }) {
  const normalized = normalizeIdentifier(identifier, channel);
  const now = new Date();
  const hourAgo = new Date(now.getTime() - 60 * 60 * 1000);

  const recentCount = await OtpChallenge.countDocuments({
    identifier: normalized,
    purpose,
    createdAt: { $gte: hourAgo },
  });
  if (recentCount >= MAX_SENDS_PER_HOUR) {
    throw new OtpError("Too many codes requested recently. Please try again in an hour.", 429);
  }

  const lastChallenge = await OtpChallenge.findOne({ identifier: normalized, purpose }).sort({
    createdAt: -1,
  });
  if (lastChallenge && now.getTime() - lastChallenge.createdAt.getTime() < RESEND_COOLDOWN_MS) {
    const waitSeconds = Math.ceil(
      (RESEND_COOLDOWN_MS - (now.getTime() - lastChallenge.createdAt.getTime())) / 1000
    );
    throw new OtpError(`Please wait ${waitSeconds}s before requesting another code.`, 429);
  }

  // Invalidate any earlier code still outstanding so it can no longer be used.
  await OtpChallenge.updateMany(
    { identifier: normalized, purpose, consumedAt: null },
    { consumedAt: now }
  );

  const code = generateOtp();
  const codeHash = await hashOtp(code);
  const expiresAt = new Date(now.getTime() + EXPIRY_MS);

  await OtpChallenge.create({ identifier: normalized, channel, purpose, codeHash, expiresAt });

  const expiryMinutes = Math.round(EXPIRY_MS / 60000);
  const text = `Your Renuka Enterprises verification code is ${code}. It expires in ${expiryMinutes} minutes. Do not share this code with anyone.`;

  if (channel === "email") {
    await sendEmail({ to: normalized, subject: "Your verification code", text });
  } else {
    await sendSms({ to: normalized, message: text });
  }

  return { expiresInSeconds: Math.round(EXPIRY_MS / 1000) };
}

/**
 * Verifies a submitted code against the latest outstanding challenge for
 * (identifier, purpose). Each wrong guess counts against MAX_ATTEMPTS,
 * after which the code is dead and a new one must be requested — this is
 * what actually makes a 6-digit code resistant to brute force; the hash
 * alone wouldn't be, since 10^6 guesses is nothing for a computer.
 */
export async function verifyOtp({ identifier, channel, purpose, code }) {
  const normalized = normalizeIdentifier(identifier, channel);
  const now = new Date();

  const challenge = await OtpChallenge.findOne({
    identifier: normalized,
    purpose,
    consumedAt: null,
  }).sort({ createdAt: -1 });

  if (!challenge) {
    throw new OtpError("No active code found for this request. Please request a new one.", 400);
  }
  if (challenge.expiresAt.getTime() < now.getTime()) {
    throw new OtpError("This code has expired. Please request a new one.", 400);
  }
  if (challenge.attempts >= MAX_ATTEMPTS) {
    throw new OtpError("Too many incorrect attempts. Please request a new code.", 429);
  }

  const matches = await compareOtp(code, challenge.codeHash);
  if (!matches) {
    challenge.attempts += 1;
    await challenge.save();
    throw new OtpError("Incorrect code.", 400);
  }

  challenge.consumedAt = now;
  await challenge.save();
  return true;
}
