import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "crypto";

process.env.RAZORPAY_KEY_SECRET = "test_secret_for_unit_tests_only";
const { verifyPaymentSignature } = await import("./razorpayService.js");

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
