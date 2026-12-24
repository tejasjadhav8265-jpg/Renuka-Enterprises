import { test } from "node:test";
import assert from "node:assert/strict";
import { validateAddressInput, isValidPincode } from "./addressService.js";

test("isValidPincode accepts a real 6-digit Indian PIN code", () => {
  assert.equal(isValidPincode("422001"), true);
});

test("isValidPincode rejects a PIN code starting with 0", () => {
  assert.equal(isValidPincode("022001"), false);
});

test("isValidPincode rejects the wrong number of digits", () => {
  assert.equal(isValidPincode("4220"), false);
});

test("validateAddressInput accepts a complete address", () => {
  const result = validateAddressInput({
    line1: "532, Sarda Cir",
    city: "Nashik",
    state: "Maharashtra",
    pincode: "422001",
  });
  assert.equal(result.valid, true);
});

test("validateAddressInput rejects a missing line1", () => {
  const result = validateAddressInput({
    city: "Nashik",
    state: "Maharashtra",
    pincode: "422001",
  });
  assert.equal(result.valid, false);
});

test("validateAddressInput rejects an invalid pincode", () => {
  const result = validateAddressInput({
    line1: "532, Sarda Cir",
    city: "Nashik",
    state: "Maharashtra",
    pincode: "12345",
  });
  assert.equal(result.valid, false);
});
