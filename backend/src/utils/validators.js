const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_RE = /^[6-9]\d{9}$/; // Indian 10-digit mobile numbers starting 6-9

export function isValidEmail(email) {
  return typeof email === "string" && EMAIL_RE.test(email.trim());
}

export function isValidMobile(mobile) {
  return typeof mobile === "string" && MOBILE_RE.test(mobile.trim());
}

export function isValidPassword(password) {
  return typeof password === "string" && password.length >= 8;
}

/**
 * Validates a registration payload and returns a list of human-readable
 * problems (empty list = valid). Keeping this as one function makes it easy
 * to unit test every rule in one place.
 */
export function validateRegistration({ name, email, mobile, password }) {
  const errors = [];
  if (!name || typeof name !== "string" || name.trim().length < 2) {
    errors.push("Name must be at least 2 characters.");
  }
  if (!isValidEmail(email)) {
    errors.push("A valid email address is required.");
  }
  if (!isValidMobile(mobile)) {
    errors.push("Mobile must be a valid 10-digit Indian number.");
  }
  if (!isValidPassword(password)) {
    errors.push("Password must be at least 8 characters.");
  }
  return errors;
}
