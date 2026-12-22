import { verifyToken } from "../utils/jwt.js";

/**
 * Reads "Authorization: Bearer <token>", verifies it, and attaches the
 * decoded payload ({ sub, role }) to req.user. Routes that need to know
 * *who* is calling (not just *that* someone is) use this before their
 * controller runs.
 */
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "Missing or invalid Authorization header." });
  }

  try {
    req.user = verifyToken(token);
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token." });
  }
}

/**
 * Role-based access control. Use after requireAuth: requireRole("admin").
 * Later phases (9/10) use this to protect /api/admin/* and /api/delivery/*.
 */
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: "You do not have access to this resource." });
    }
    next();
  };
}
