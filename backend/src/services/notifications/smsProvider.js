/**
 * Two interchangeable ways to "send an SMS," both exposing the same
 * sendSms({ to, message }) shape — notificationService.js picks one based
 * on SMS_PROVIDER so the rest of the app never knows which.
 */

/** Dev/test mode: never sends anything for real, just logs it to this server's console. */
async function sendSmsConsole({ to, message }) {
  console.log(`\n[DEV SMS — not actually sent]\nTo: +91${to}\n\n${message}\n`);
  return { provider: "console" };
}

/**
 * Real SMS via MSG91 (https://msg91.com), a common India-focused SMS API.
 * Needs MSG91_AUTH_KEY and MSG91_SENDER_ID in `.env`.
 *
 * Important India-specific requirement MSG91 itself can't bypass: any SMS
 * template sent to Indian numbers must first be registered on a DLT
 * (Distributed Ledger Technology) platform via your telecom operator —
 * this is a TRAI (telecom regulator) anti-spam rule, not an MSG91 quirk.
 * An unregistered template is silently dropped by carriers, not rejected
 * with an error, which makes it a confusing first failure if you don't
 * know to expect it. See docs/EXTERNAL_SERVICES_AND_COSTS.md.
 *
 * Untested against the real MSG91 API in this session (no key available
 * here) — test it yourself once you have an MSG91 account + DLT template.
 */
async function sendSmsMsg91({ to, message }) {
  const authKey = process.env.MSG91_AUTH_KEY;
  const senderId = process.env.MSG91_SENDER_ID;
  if (!authKey || !senderId) {
    throw new Error(
      "MSG91_AUTH_KEY and MSG91_SENDER_ID must be set in .env to use SMS_PROVIDER=msg91."
    );
  }

  const response = await fetch("https://api.msg91.com/api/v5/flow/", {
    method: "POST",
    headers: {
      authkey: authKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      sender: senderId,
      short_url: "0",
      mobiles: `91${to}`,
      message,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`MSG91 API error (${response.status}): ${body}`);
  }

  return { provider: "msg91" };
}

const providers = {
  console: sendSmsConsole,
  msg91: sendSmsMsg91,
};

export function getSmsProvider(name) {
  const provider = providers[name];
  if (!provider) {
    throw new Error(`Unknown SMS_PROVIDER "${name}". Valid options: ${Object.keys(providers).join(", ")}.`);
  }
  return provider;
}
