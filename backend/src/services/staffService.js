import { User } from "../models/User.js";
import { hashPassword } from "../utils/password.js";
import { validateRegistration } from "../utils/validators.js";
import { toPublicUser } from "./authService.js";
import { notifyStaffAccountCreated } from "./notifications/notifyEvents.js";

export class StaffError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "StaffError";
    this.statusCode = statusCode;
  }
}

/**
 * Admin-created accounts, not self-registration — a delivery person doesn't
 * sign themselves up, the business owner sets them up after hiring them.
 * Skips the OTP/email-link verification flow entirely: the admin is
 * personally vouching for this person's identity and contact details by
 * creating the account, the same trust basis as an employer handing
 * someone their work login. emailVerified/mobileVerified/active are all set
 * true immediately, not left for the person to verify themselves later.
 *
 * Deliberately only ever creates role "delivery" — never "admin". Letting
 * this endpoint create more admins would turn "an admin account is
 * compromised" into "the attacker can mint more admin accounts," a much
 * bigger blast radius than minting a delivery account. The very first admin
 * stays script-only (see promoteToAdmin.js); more admins would need the
 * same kind of deliberate, out-of-band step, not a web form.
 */
export async function createDeliveryStaff({ name, email, mobile, password }) {
  const errors = validateRegistration({ name, email, mobile, password });
  if (errors.length > 0) {
    throw new StaffError(errors.join(" "), 422);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({
    $or: [{ email: normalizedEmail }, { mobile: mobile.trim() }],
  });
  if (existing) {
    throw new StaffError("An account with this email or mobile already exists.", 409);
  }

  const passwordHash = await hashPassword(password);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    mobile: mobile.trim(),
    passwordHash,
    role: "delivery",
    emailVerified: true,
    mobileVerified: true,
    active: true,
  });

  // The admin already sees the credentials in the dashboard after creating
  // this account (and can share them directly), but emailing them too means
  // the business owner doesn't have to be the one relaying a password by
  // hand every time they hire someone.
  await notifyStaffAccountCreated(user, password);

  return toPublicUser(user);
}

export async function listDeliveryStaff() {
  return User.find({ role: "delivery" }).select("name email mobile active createdAt").sort({ name: 1 }).lean();
}
