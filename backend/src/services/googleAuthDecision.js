/**
 * Pure decision logic for Google Sign-In account resolution — no database,
 * no network, just: given what we already found in the database and what
 * Google's token says, what should happen? Kept separate from
 * googleAuthService.js so it can be unit tested without a real database or
 * a real Google ID token.
 *
 * The "conflict" case is the important security one: if someone registered
 * an account with a password using a stranger's email (without access to
 * that inbox, so they could never complete our own email-OTP verification),
 * and the real owner later tries "Sign in with Google" with that same
 * email, we must NOT silently link Google to that existing account — the
 * attacker's password would then still work on it. Only link automatically
 * when the existing account's email is already verified, proving its
 * owner really does control that inbox.
 */
export function decideGoogleAuthAction({ existingByGoogleId, existingByEmail }) {
  if (existingByGoogleId) {
    return { action: "login", user: existingByGoogleId };
  }
  if (existingByEmail) {
    if (existingByEmail.emailVerified) {
      return { action: "link", user: existingByEmail };
    }
    return { action: "conflict", user: existingByEmail };
  }
  return { action: "create" };
}
