import { test } from "node:test";
import assert from "node:assert/strict";
import { validateSettingsUpdate } from "./businessSettingsService.js";

test("validateSettingsUpdate accepts a valid partial update", () => {
  const result = validateSettingsUpdate({ deliveryBaseFee: 120 });
  assert.equal(result.valid, true);
});

test("validateSettingsUpdate accepts an update covering every field", () => {
  const result = validateSettingsUpdate({
    deliveryBaseFee: 120,
    deliveryPerKmFee: 12,
    deliveryFreeKm: 6,
    deliveryMaxServiceKm: 50,
  });
  assert.equal(result.valid, true);
});

test("validateSettingsUpdate rejects a negative fee", () => {
  const result = validateSettingsUpdate({ deliveryPerKmFee: -5 });
  assert.equal(result.valid, false);
});

test("validateSettingsUpdate rejects a non-numeric value", () => {
  const result = validateSettingsUpdate({ deliveryBaseFee: "a lot" });
  assert.equal(result.valid, false);
});

test("validateSettingsUpdate ignores fields that aren't being changed", () => {
  const result = validateSettingsUpdate({});
  assert.equal(result.valid, true);
});
