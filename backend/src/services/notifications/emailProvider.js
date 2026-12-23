/**
 * Two interchangeable ways to "send an email," both exposing the same
 * sendEmail({ to, subject, text }) shape — notificationService.js picks
 * one based on EMAIL_PROVIDER so the rest of the app never knows which.
 */

/** Dev/test mode: never sends anything for real, just logs it to this server's console. */
async function sendEmailConsole({ to, subject, text }) {
  console.log(
    `\n[DEV EMAIL — not actually sent]\nTo: ${to}\nSubject: ${subject}\n\n${text}\n`
  );
  return { provider: "console" };
}

/**
 * Real email via Resend (https://resend.com). Needs RESEND_API_KEY and
 * RESEND_FROM_EMAIL (a verified sender on your Resend account) in `.env`.
 * Untested against the real Resend API in this session (no key available
 * here) — test it yourself once you have a Resend account, same as Atlas.
 */
async function sendEmailResend({ to, subject, text }) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) {
    throw new Error(
      "RESEND_API_KEY and RESEND_FROM_EMAIL must be set in .env to use EMAIL_PROVIDER=resend."
    );
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to, subject, text }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Resend API error (${response.status}): ${body}`);
  }

  return { provider: "resend" };
}

const providers = {
  console: sendEmailConsole,
  resend: sendEmailResend,
};

export function getEmailProvider(name) {
  const provider = providers[name];
  if (!provider) {
    throw new Error(`Unknown EMAIL_PROVIDER "${name}". Valid options: ${Object.keys(providers).join(", ")}.`);
  }
  return provider;
}
