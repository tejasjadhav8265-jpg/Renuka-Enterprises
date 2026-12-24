import crypto from "crypto";
import Razorpay from "razorpay";

export class PaymentError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "PaymentError";
    this.statusCode = statusCode;
  }
}

function getClient() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    throw new PaymentError(
      "UPI payment isn't set up yet. Use Cash on Delivery, or see docs/RAZORPAY_SETUP.md.",
      503
    );
  }
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

/**
 * Creates a Razorpay order for `amountRupees` and returns its id — this is
 * what the frontend hands to the Razorpay Checkout widget to open the
 * actual UPI payment screen. No money moves yet; this just registers the
 * amount with Razorpay so it can later match a completed payment to it.
 */
export async function createRazorpayOrder({ amountRupees, receipt }) {
  const client = getClient();
  try {
    const order = await client.orders.create({
      amount: Math.round(amountRupees * 100), // Razorpay wants paise, not rupees
      currency: "INR",
      receipt,
    });
    return order.id;
  } catch (error) {
    throw new PaymentError(
      "Could not start the payment. Please try again shortly.",
      502
    );
  }
}

/**
 * Pure (no network call): recomputes the signature Razorpay says it will
 * send back after a successful payment, and checks it matches what the
 * frontend reported. This is what actually proves the payment succeeded —
 * the frontend's own "success" callback firing proves nothing by itself,
 * since anyone can fake a browser callback. Only someone holding the
 * account's secret key (Razorpay, and us) can produce a matching signature.
 */
export function verifyPaymentSignature({ razorpayOrderId, razorpayPaymentId, razorpaySignature }) {
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) return false;

  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");

  const a = Buffer.from(expected);
  const b = Buffer.from(razorpaySignature || "");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
