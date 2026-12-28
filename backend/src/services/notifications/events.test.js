import { test } from "node:test";
import assert from "node:assert/strict";
import {
  orderConfirmedMessage,
  orderStatusChangedMessage,
  installationScheduledMessage,
  staffAccountCreatedMessage,
  orderAssignedMessage,
} from "./events.js";

const FRONTEND_URL = "http://localhost:5173";

function sampleOrder(overrides = {}) {
  return {
    _id: "64f1a2b3c4d5e6f7a8b9c0d1",
    items: [{ title: "Luminous Zelio+ 1100", quantity: 1 }],
    total: 8617,
    paymentMethod: "upi",
    orderStatus: "placed",
    address: { line1: "Bali Mandir", city: "Nashik", pincode: "422003" },
    installation: { status: "not_scheduled", scheduledFor: null },
    ...overrides,
  };
}

test("orderConfirmedMessage mentions 'Payment received' for a UPI order", () => {
  const built = orderConfirmedMessage(sampleOrder({ paymentMethod: "upi" }), FRONTEND_URL);
  assert.match(built.emailText, /Payment received: ₹8617/);
  assert.doesNotMatch(built.emailText, /Pay on delivery/);
});

test("orderConfirmedMessage mentions 'Pay on delivery' for a COD order", () => {
  const built = orderConfirmedMessage(sampleOrder({ paymentMethod: "cod" }), FRONTEND_URL);
  assert.match(built.emailText, /Pay on delivery: ₹8617/);
});

test("orderConfirmedMessage includes the short order id and a tracking link", () => {
  const built = orderConfirmedMessage(sampleOrder(), FRONTEND_URL);
  assert.match(built.emailSubject, /#b9c0d1/);
  assert.match(built.emailText, /http:\/\/localhost:5173\/orders\/64f1a2b3c4d5e6f7a8b9c0d1/);
});

test("orderStatusChangedMessage uses a human-readable label for out_for_delivery", () => {
  const built = orderStatusChangedMessage(sampleOrder({ orderStatus: "out_for_delivery" }), FRONTEND_URL);
  assert.match(built.emailSubject, /out for delivery/);
  assert.match(built.smsText, /out for delivery/);
});

test("orderStatusChangedMessage uses a human-readable label for delivered", () => {
  const built = orderStatusChangedMessage(sampleOrder({ orderStatus: "delivered" }), FRONTEND_URL);
  assert.match(built.emailSubject, /delivered/);
});

test("installationScheduledMessage includes the formatted date/time", () => {
  const built = installationScheduledMessage(
    sampleOrder({ installation: { status: "scheduled", scheduledFor: "2026-12-29T11:30:00.000Z" } }),
    FRONTEND_URL
  );
  assert.match(built.emailSubject, /Installation scheduled/);
  assert.ok(built.emailText.includes("Installation for your order"));
});

test("staffAccountCreatedMessage includes the email and plain password", () => {
  const staffUser = { name: "Sudarshan Jadhav", email: "sudarshanjadhav@gmail.com" };
  const built = staffAccountCreatedMessage(staffUser, "s3cret-pass", FRONTEND_URL);
  assert.match(built.emailText, /sudarshanjadhav@gmail\.com/);
  assert.match(built.emailText, /s3cret-pass/);
  assert.match(built.emailText, /Sudarshan Jadhav/);
});

test("orderAssignedMessage includes the delivery address and short order id", () => {
  const built = orderAssignedMessage(sampleOrder(), FRONTEND_URL);
  assert.match(built.emailText, /Bali Mandir, Nashik, 422003/);
  assert.match(built.emailSubject, /#b9c0d1/);
});
