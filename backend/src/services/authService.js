import { User } from "../models/User.js";
import { hashPassword, verifyPassword } from "../utils/password.js";
import { signToken } from "../utils/jwt.js";
import { validateRegistration } from "../utils/validators.js";

export class AuthError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "AuthError";
    this.statusCode = statusCode;
  }
}

/** Strips passwordHash (and other internals) before a user ever leaves this layer. */
function toPublicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    mobile: user.mobile,
    role: user.role,
    emailVerified: user.emailVerified,
    mobileVerified: user.mobileVerified,
  };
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
  if (!email || !password) {
    throw new AuthError("Email and password are required.", 422);
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user) {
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
