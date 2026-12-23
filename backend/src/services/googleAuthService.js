import { OAuth2Client } from "google-auth-library";
import { User } from "../models/User.js";
import { AuthError, recomputeActive } from "./authService.js";
import { decideGoogleAuthAction } from "./googleAuthDecision.js";

let client;
function getClient() {
  if (!client) {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) {
      throw new Error("GOOGLE_CLIENT_ID must be set in .env to use Google Sign-In.");
    }
    client = new OAuth2Client(clientId);
  }
  return client;
}

/**
 * Verifies a Google ID token's signature, expiry, and audience (that it was
 * really issued for *this* app, not some other site) and returns its
 * payload. Throws if the token is invalid, expired, or forged.
 *
 * Untested against a real Google token in this session — this cloud
 * session has no Google OAuth Client ID. Test this yourself once you've
 * created one (see docs/GOOGLE_OAUTH_SETUP.md).
 */
export async function verifyGoogleIdToken(idToken) {
  const ticket = await getClient().verifyIdToken({
    idToken,
    audience: process.env.GOOGLE_CLIENT_ID,
  });
  return ticket.getPayload();
}

/**
 * Finds-or-creates-or-links the User document for a verified Google
 * payload. All the actual decision-making lives in the pure
 * decideGoogleAuthAction() — this function is just the database wiring
 * around it.
 */
export async function resolveGoogleUser(payload) {
  const email = payload.email.trim().toLowerCase();
  const [existingByGoogleId, existingByEmail] = await Promise.all([
    User.findOne({ googleId: payload.sub }),
    User.findOne({ email }),
  ]);

  const decision = decideGoogleAuthAction({ existingByGoogleId, existingByEmail });

  switch (decision.action) {
    case "login":
      return decision.user;

    case "link": {
      const user = decision.user;
      user.googleId = payload.sub;
      recomputeActive(user);
      await user.save();
      return user;
    }

    case "conflict":
      throw new AuthError(
        "An account with this email already exists but hasn't been verified yet. " +
          "Please log in with your password and verify your email first, then try Google Sign-In again.",
        409
      );

    case "create": {
      const user = await User.create({
        name: payload.name || email,
        email,
        googleId: payload.sub,
        emailVerified: Boolean(payload.email_verified),
        // mobile stays unset — collected via PATCH /api/auth/profile/mobile
        // and verified via OTP before `active` can become true.
      });
      return user;
    }

    default:
      throw new Error(`Unhandled Google auth decision action: ${decision.action}`);
  }
}
