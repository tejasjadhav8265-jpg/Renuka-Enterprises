import { User } from "../models/User.js";
import { hashPassword, verifyPassword } from "../utils/password.js";
import { signToken } from "../utils/jwt.js";
import { validateRegistration, isValidMobile } from "../utils/validators.js";

export class AuthError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "AuthError";
    this.statusCode = statusCode;
  }
}

/** Strips passwordHash (and other internals) before a user ever leaves this layer. */
export function toPublicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    mobile: user.mobile ?? null,
    role: user.role,
    emailVerified: user.emailVerified,
    mobileVerified: user.mobileVerified,
    active: user.active,
    hasPassword: Boolean(user.passwordHash),
    googleLinked: Boolean(user.googleId),
  };
}

/**
 * An account is `active` once every verification its sign-up path requires
 * is done: email + mobile, always. Called after any OTP verification or
 * Google-account linking that could change emailVerified/mobileVerified —
 * does NOT save the document, so the caller controls when it's persisted.
 */
export function recomputeActive(user) {
  user.active = Boolean(user.emailVerified && user.mobileVerified);
  return user.active;
}

export async function registerUser({ name, email, mobile, password }) {
  const errors = validateRegistration({ name, email, mobile, password });
  if (errors.length > 0) {
    throw new AuthError(errors.join(" "), 422);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({
    $or: [{ email: normalizedEmail }, { mobile: mobile.trim() }],
  });
  if (existing) {
    throw new AuthError("An account with this email or mobile already exists.", 409);
  }

  const passwordHash = await hashPassword(password);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    mobile: mobile.trim(),
    passwordHash,
  });

  return { user: toPublicUser(user), token: signToken(user) };
}

/**
 * Deliberately returns the same generic error for "no such email" and "wrong
 * password" — telling an attacker which one was wrong makes it easier to
 * enumerate valid accounts.
 */
export async function loginUser({ email, password }) {
  // Explicit typeof checks (not just truthiness) so a non-string value —
  // e.g. an attacker probing with a JSON object instead of a string, which
  // Mongoose would otherwise be asked to interpret as a query operator —
  // is rejected here with a clean 422, never reaches a database query.
  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    throw new AuthError("Email and password are required.", 422);
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user || !user.passwordHash) {
    // No account, or a Google-only account with no password set — same
    // generic error either way, so an attacker learns nothing either way.
    throw new AuthError("Invalid email or password.", 401);
  }

  const passwordMatches = await verifyPassword(password, user.passwordHash);
  if (!passwordMatches) {
    throw new AuthError("Invalid email or password.", 401);
  }

  return { user: toPublicUser(user), token: signToken(user) };
}

export async function getUserById(id) {
  const user = await User.findById(id);
  if (!user) {
    throw new AuthError("User not found.", 404);
  }
  return toPublicUser(user);
}

/**
 * Marks one channel (email or mobile) as verified on a user, recomputes
 * `active`, and saves — called by otpController after otpService confirms
 * the submitted code was correct. Returns the updated public user.
 */
export async function markChannelVerified(id, channel) {
  const user = await User.findById(id);
  if (!user) {
    throw new AuthError("User not found.", 404);
  }
  if (channel === "email") {
    user.emailVerified = true;
  } else {
    user.mobileVerified = true;
  }
  recomputeActive(user);
  await user.save();
  return toPublicUser(user);
}

/**
 * Lets a user add/update their own mobile number before it's verified —
 * used by Google Sign-In accounts, which start with no mobile at all.
 * Refuses once mobileVerified is true: changing a verified number should
 * go through re-verification, not a silent overwrite.
 */
export async function setPendingMobile(id, mobile) {
  const user = await User.findById(id);
  if (!user) {
    throw new AuthError("User not found.", 404);
  }
  if (user.mobileVerified) {
    throw new AuthError("Your mobile number is already verified. Contact support to change it.", 409);
  }
  if (!isValidMobile(mobile)) {
    throw new AuthError("Mobile must be a valid 10-digit Indian number.", 422);
  }
  const trimmed = mobile.trim();
  const clash = await User.findOne({ mobile: trimmed, _id: { $ne: user._id } });
  if (clash) {
    throw new AuthError("This mobile number is already registered to another account.", 409);
  }
  user.mobile = trimmed;
  await user.save();
  return toPublicUser(user);
}
