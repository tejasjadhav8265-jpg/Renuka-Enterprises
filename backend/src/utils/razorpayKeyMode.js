/**
 * Razorpay key IDs are self-describing: a test-mode key always starts
 * "rzp_test_", a live key always starts "rzp_live_". Used to catch a real,
 * costly mistake before it happens — deploying with the wrong kind of key
 * for the environment (customers unable to pay for real in production, or
 * a live key left active somewhere it shouldn't be).
 */
export function detectRazorpayKeyMode(keyId) {
  if (!keyId) return null;
  if (keyId.startsWith("rzp_live_")) return "live";
  if (keyId.startsWith("rzp_test_")) return "test";
  return "unknown";
}

/**
 * Returns a human-readable warning string if the key mode looks wrong for
 * the environment, or null if there's nothing to warn about (including
 * when no key is configured at all — COD-only is a valid setup).
 */
export function razorpayKeyModeWarning(keyId, nodeEnv) {
  const mode = detectRazorpayKeyMode(keyId);
  if (!mode) return null;

  const isProduction = nodeEnv === "production";
  if (isProduction && mode === "test") {
    return (
      "RAZORPAY_KEY_ID looks like a TEST-mode key (rzp_test_...) while " +
      "NODE_ENV=production. Customers will not be able to pay with real " +
      "money until this is switched to a live key (rzp_live_...)."
    );
  }
  if (!isProduction && mode === "live") {
    return (
      "RAZORPAY_KEY_ID looks like a LIVE-mode key (rzp_live_...) while " +
      "NODE_ENV is not 'production'. A real UPI payment could be attempted " +
      "against this key from a non-production environment — double-check " +
      "this is intentional."
    );
  }
  return null;
}
