import { verifyWebhookSignature } from "../services/razorpayService.js";
import { confirmPaymentFromWebhook } from "../services/orderService.js";

/**
 * Receives Razorpay's server-to-server payment notifications — see
 * routes/webhookRoutes.js for why this route needs the raw request body,
 * and docs/DEPLOYMENT.md for how to configure this URL in the Razorpay
 * dashboard. Always responds 200 once the signature is valid (even for an
 * event this app doesn't act on), so Razorpay doesn't keep retrying a
 * delivery there's nothing wrong with — only an invalid signature or a
 * missing webhook secret gets rejected.
 */
export async function handleRazorpayWebhook(req, res) {
  const signature = req.headers["x-razorpay-signature"];
  const rawBody = req.body; // a Buffer — see webhookRoutes.js's express.raw()

  if (!process.env.RAZORPAY_WEBHOOK_SECRET) {
    console.error("Razorpay webhook received, but RAZORPAY_WEBHOOK_SECRET isn't set.");
    return res.status(503).json({ error: "Webhook isn't configured yet." });
  }

  if (!verifyWebhookSignature(rawBody, signature)) {
    return res.status(400).json({ error: "Invalid webhook signature." });
  }

  let payload;
  try {
    payload = JSON.parse(rawBody.toString("utf8"));
  } catch {
    return res.status(400).json({ error: "Invalid JSON." });
  }

  // Deliberately narrow: only payment.captured (the definitive "money
  // received" event) is acted on. payment.failed is NOT treated as "the
  // order failed" here — a Razorpay order can have several payment
  // attempts, so an earlier failed attempt arriving after a later
  // successful one could otherwise wrongly flip a paid order back to
  // failed. A failed attempt is already visible to the customer in their
  // own browser, which is what the existing retry-payment flow is for.
  if (payload.event === "payment.captured") {
    const payment = payload.payload?.payment?.entity;
    if (payment?.order_id && payment?.id) {
      await confirmPaymentFromWebhook({
        razorpayOrderId: payment.order_id,
        razorpayPaymentId: payment.id,
      });
    }
  }

  return res.status(200).json({ received: true });
}
