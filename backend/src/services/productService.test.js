import { test } from "node:test";
import assert from "node:assert/strict";
import { validateProductInput, shouldRecordPriceChange } from "./productService.js";

test("validateProductInput accepts a well-formed product", () => {
  const errors = validateProductInput({
    brand: "Luminous",
    category: "inverter",
    modelName: "Zelio+ 1100",
    title: "Luminous Zelio+ 1100",
  });
  assert.deepEqual(errors, []);
});

test("validateProductInput rejects a missing brand", () => {
  const errors = validateProductInput({
    brand: "",
    category: "inverter",
    modelName: "Zelio+ 1100",
    title: "Luminous Zelio+ 1100",
  });
  assert.ok(errors.some((e) => e.includes("Brand")));
});

test("validateProductInput rejects an invalid category", () => {
  const errors = validateProductInput({
    brand: "Luminous",
    category: "toaster",
    modelName: "Zelio+ 1100",
    title: "Luminous Zelio+ 1100",
  });
  assert.ok(errors.some((e) => e.includes("Category")));
});

test("validateProductInput rejects a missing model name and title", () => {
  const errors = validateProductInput({ brand: "Luminous", category: "battery", modelName: "", title: "" });
  assert.equal(errors.length, 2);
});

test("shouldRecordPriceChange is true when price actually changes", () => {
  assert.equal(shouldRecordPriceChange(15000, 15500), true);
  assert.equal(shouldRecordPriceChange(null, 15500), true);
});

test("shouldRecordPriceChange is false when price is unchanged", () => {
  assert.equal(shouldRecordPriceChange(15000, 15000), false);
});
