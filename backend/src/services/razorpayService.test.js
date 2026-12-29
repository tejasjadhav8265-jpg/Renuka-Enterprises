import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "crypto";

process.env.RAZORPAY_KEY_SECRET = "test_secret_for_unit_tests_only";
process.env.RAZORPAY_WEBHOOK_SECRET = "test_webhook_secret_for_unit_tests_only";
const { verifyPaymentSignature, verifyWebhookSignature } = await import("./razorpayService.js");

function signaturefor(orderId, paymentId, secret) {
  return crypto.createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest("hex");
}

test("verifyPaymentSignature accepts a correctly signed payment", () => {
  const razorpayOrderId = "order_abc123";
  const razorpayPaymentId = "pay_xyz789";
  const razorpaySignature = signaturefor(
    razorpayOrderId,
    razorpayPaymentId,
    process.env.RAZORPAY_KEY_SECRET
  );

  assert.equal(
    verifyPaymentSignature({ razorpayOrderId, razorpayPaymentId, razorpaySignature }),
    true
  );
});

test("verifyPaymentSignature rejects a tampered signature", () => {
  const razorpayOrderId = "order_abc123";
  const razorpayPaymentId = "pay_xyz789";
  const razorpaySignature = signaturefor(razorpayOrderId, razorpayPaymentId, "wrong_secret");

  assert.equal(
    verifyPaymentSignature({ razorpayOrderId, razorpayPaymentId, razorpaySignature }),
    false
  );
});

test("verifyPaymentSignature rejects a payment id swapped for another order's", () => {
  const razorpayOrderId = "order_abc123";
  const realSignature = signaturefor(
    razorpayOrderId,
    "pay_real",
    process.env.RAZORPAY_KEY_SECRET
  );

  assert.equal(
    verifyPaymentSignature({
      razorpayOrderId,
      razorpayPaymentId: "pay_attacker_swapped_in",
      razorpaySignature: realSignature,
    }),
    false
  );
});

test("verifyPaymentSignature rejects a missing signature", () => {
  assert.equal(
    verifyPaymentSignature({
      razorpayOrderId: "order_abc123",
      razorpayPaymentId: "pay_xyz789",
      razorpaySignature: undefined,
    }),
    false
  );
});

function webhookSignatureFor(rawBody, secret) {
  return crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
}

test("verifyWebhookSignature accepts a correctly signed webhook body", () => {
  const rawBody = Buffer.from(JSON.stringify({ event: "payment.captured" }));
  const signature = webhookSignatureFor(rawBody, process.env.RAZORPAY_WEBHOOK_SECRET);
  assert.equal(verifyWebhookSignature(rawBody, signature), true);
});

test("verifyWebhookSignature rejects a body that doesn't match the signature", () => {
  const signedBody = Buffer.from(JSON.stringify({ event: "payment.captured" }));
  const signature = webhookSignatureFor(signedBody, process.env.RAZORPAY_WEBHOOK_SECRET);
  const tamperedBody = Buffer.from(JSON.stringify({ event: "payment.captured", amount: 1 }));
  assert.equal(verifyWebhookSignature(tamperedBody, signature), false);
});

test("verifyWebhookSignature rejects a signature made with the wrong secret", () => {
  const rawBody = Buffer.from(JSON.stringify({ event: "payment.captured" }));
  const signature = webhookSignatureFor(rawBody, "wrong_secret");
  assert.equal(verifyWebhookSignature(rawBody, signature), false);
});

test("verifyWebhookSignature rejects a missing signature", () => {
  const rawBody = Buffer.from(JSON.stringify({ event: "payment.captured" }));
  assert.equal(verifyWebhookSignature(rawBody, undefined), false);
});

test("verifyWebhookSignature rejects everything when RAZORPAY_WEBHOOK_SECRET isn't set", async () => {
  const original = process.env.RAZORPAY_WEBHOOK_SECRET;
  delete process.env.RAZORPAY_WEBHOOK_SECRET;
  try {
    const rawBody = Buffer.from(JSON.stringify({ event: "payment.captured" }));
    const signature = webhookSignatureFor(rawBody, "whatever");
    assert.equal(verifyWebhookSignature(rawBody, signature), false);
  } finally {
    process.env.RAZORPAY_WEBHOOK_SECRET = original;
  }
});
