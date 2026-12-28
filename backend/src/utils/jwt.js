import jwt from "jsonwebtoken";

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not set — add it to backend/.env");
  }
  return secret;
}

/**
 * Issues a signed JWT carrying only the fields needed to identify and
 * authorize the user — never the password hash, never anything sensitive.
 * The token is stateless: the server verifies the signature and expiry,
 * it doesn't look up a session store.
 */
export function signToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    getSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d", algorithm: "HS256" }
  );
}

/**
 * Verifies a token's signature and expiry. Throws if invalid/expired —
 * callers (authMiddleware) are expected to catch that and respond 401.
 * `algorithms` is pinned explicitly (defense in depth against algorithm-
 * confusion attacks) rather than left to jsonwebtoken's own inference.
 */
export function verifyToken(token) {
  return jwt.verify(token, getSecret(), { algorithms: ["HS256"] });
}
