import { test } from "node:test";
import assert from "node:assert/strict";
import { computeOrderTotals, hasEnoughStock, validateDeliveryUpdate } from "./orderService.js";

test("computeOrderTotals sums item lines and adds the delivery fee", () => {
  const items = [
    { sellingPrice: 12000, quantity: 1 },
    { sellingPrice: 8500, quantity: 2 },
  ];
  const { subtotal, total } = computeOrderTotals(items, 160);
  assert.equal(subtotal, 29000);
  assert.equal(total, 29160);
});

test("computeOrderTotals handles a single single-quantity item with no delivery fee", () => {
  const items = [{ sellingPrice: 999.5, quantity: 1 }];
  const { subtotal, total } = computeOrderTotals(items, 0);
  assert.equal(subtotal, 999.5);
  assert.equal(total, 999.5);
});

test("computeOrderTotals rounds to the nearest paisa", () => {
  const items = [{ sellingPrice: 10.005, quantity: 3 }];
  const { total } = computeOrderTotals(items, 0.001);
  assert.equal(total, 30.02);
});

test("hasEnoughStock treats untracked (null) stock as always available", () => {
  assert.equal(hasEnoughStock(null, 20), true);
});

test("hasEnoughStock allows a quantity at or below what's in stock", () => {
  assert.equal(hasEnoughStock(5, 5), true);
  assert.equal(hasEnoughStock(5, 3), true);
});

test("hasEnoughStock rejects a quantity above what's in stock", () => {
  assert.equal(hasEnoughStock(2, 3), false);
  assert.equal(hasEnoughStock(0, 1), false);
});

test("validateDeliveryUpdate allows moving an order to out_for_delivery or delivered", () => {
  assert.equal(validateDeliveryUpdate({ orderStatus: "out_for_delivery" }).valid, true);
  assert.equal(validateDeliveryUpdate({ orderStatus: "delivered" }).valid, true);
});

test("validateDeliveryUpdate rejects orderStatus values outside delivery staff's reach", () => {
  assert.equal(validateDeliveryUpdate({ orderStatus: "cancelled" }).valid, false);
  assert.equal(validateDeliveryUpdate({ orderStatus: "placed" }).valid, false);
});

test("validateDeliveryUpdate allows marking a COD order paid", () => {
  const result = validateDeliveryUpdate({ paymentStatus: "paid", paymentMethod: "cod" });
  assert.equal(result.valid, true);
});

test("validateDeliveryUpdate rejects marking a UPI order's payment status", () => {
  const result = validateDeliveryUpdate({ paymentStatus: "paid", paymentMethod: "upi" });
  assert.equal(result.valid, false);
});

test("validateDeliveryUpdate rejects any paymentStatus other than paid", () => {
  const result = validateDeliveryUpdate({ paymentStatus: "failed", paymentMethod: "cod" });
  assert.equal(result.valid, false);
});
