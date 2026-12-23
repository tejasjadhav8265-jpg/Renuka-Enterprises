/**
 * A minimal fixed-window rate limiter keyed by IP address, stored in memory.
 * This is deliberately simple — no Redis, no new dependency — which is the
 * right tradeoff for a single backend instance; it would need to move to a
 * shared store (e.g. Redis) if the app ever runs on more than one server
 * process, since each process would otherwise count independently.
 *
 * This exists as a second layer on top of otpService's own per-identifier
 * cooldown/hourly-cap: that stops spamming one email/mobile, this stops one
 * IP from hammering the endpoint across many different identifiers.
 */
export function createRateLimiter({ windowMs, max }) {
  const hits = new Map(); // ip -> { count, windowStart }

  return function rateLimit(req, res, next) {
    const now = Date.now();
    const key = req.ip;
    const entry = hits.get(key);

    if (!entry || now - entry.windowStart >= windowMs) {
      hits.set(key, { count: 1, windowStart: now });
      return next();
    }

    if (entry.count >= max) {
      return res.status(429).json({ error: "Too many requests. Please slow down and try again shortly." });
    }

    entry.count += 1;
    next();
  };
}
