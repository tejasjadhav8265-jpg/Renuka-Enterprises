import bcrypt from "bcryptjs";

const SALT_ROUNDS = 12;

/**
 * Hashes a plain-text password. 12 salt rounds is a common balance between
 * security and login speed in 2026 — raising it makes brute-forcing a stolen
 * hash slower, at the cost of a slightly slower login for real users.
 */
export async function hashPassword(plainTextPassword) {
  return bcrypt.hash(plainTextPassword, SALT_ROUNDS);
}

/**
 * Compares a plain-text password against a stored hash. Always use this —
 * never compare passwords with `===`, which would require storing them in
 * plain text.
 */
export async function verifyPassword(plainTextPassword, passwordHash) {
  return bcrypt.compare(plainTextPassword, passwordHash);
}
