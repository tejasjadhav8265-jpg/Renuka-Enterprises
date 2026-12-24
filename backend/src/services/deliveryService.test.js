import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateDeliveryFee } from "./deliveryService.js";

const settings = { baseFee: 100, perKmFee: 10, freeKm: 5, maxServiceKm: 40 };

test("calculateDeliveryFee charges only the base fee within the free radius", () => {
  const result = calculateDeliveryFee(3, settings);
  assert.equal(result.withinServiceArea, true);
  assert.equal(result.fee, 100);
});

test("calculateDeliveryFee adds the per-km rate beyond the free radius", () => {
  const result = calculateDeliveryFee(15, settings);
  assert.equal(result.withinServiceArea, true);
  assert.equal(result.fee, 100 + 10 * 10);
});

test("calculateDeliveryFee marks addresses beyond the max radius as out of area", () => {
  const result = calculateDeliveryFee(50, settings);
  assert.equal(result.withinServiceArea, false);
  assert.equal(result.fee, null);
});

test("calculateDeliveryFee treats the max radius itself as still deliverable", () => {
  const result = calculateDeliveryFee(40, settings);
  assert.equal(result.withinServiceArea, true);
});
