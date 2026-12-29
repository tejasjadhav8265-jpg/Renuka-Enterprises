/**
 * Parses TRUST_PROXY into whatever `app.set("trust proxy", ...)` expects.
 * Needed once the app sits behind a real reverse proxy (Render, Vercel,
 * any load balancer) — otherwise `req.ip` is the proxy's own address for
 * every request, which breaks per-IP rate limiting (everyone looks like
 * one client) and can let an attacker spoof X-Forwarded-For to dodge it
 * entirely. Left unset, Express's own default (don't trust any proxy)
 * applies — correct for local development, where there is no proxy.
 *
 * Returns undefined when TRUST_PROXY isn't set, so the caller knows to
 * leave Express's default alone rather than overwrite it with something
 * wrong. A bare numeric string becomes a real number (Express treats a
 * number specially, as a hop count — a string would instead be parsed as
 * an IP address/subnet to match, which is a different, wrong thing).
 */
export function parseTrustProxyValue(raw) {
  if (raw === undefined || raw === "") return undefined;
  if (raw === "true") return true;
  if (raw === "false") return false;
  if (/^\d+$/.test(raw)) return Number(raw);
  return raw; // an IP, subnet, or comma-separated list — passed through as-is
}
