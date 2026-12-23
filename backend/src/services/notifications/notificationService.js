import { getEmailProvider } from "./emailProvider.js";
import { getSmsProvider } from "./smsProvider.js";

/**
 * Single entry point the rest of the app calls to send an email or SMS —
 * it never knows or cares which underlying provider is active. Swapping
 * EMAIL_PROVIDER/SMS_PROVIDER in `.env` (console -> resend/msg91) is the
 * only change needed to go from dev/test mode to real delivery; nothing
 * in otpService or any controller changes.
 */
export async function sendEmail({ to, subject, text }) {
  const provider = getEmailProvider(process.env.EMAIL_PROVIDER || "console");
  return provider({ to, subject, text });
}

export async function sendSms({ to, message }) {
  const provider = getSmsProvider(process.env.SMS_PROVIDER || "console");
  return provider({ to, message });
}
