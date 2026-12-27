import { test } from "node:test";
import assert from "node:assert/strict";
import { computeOrderTotals, hasEnoughStock } from "./orderService.js";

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
