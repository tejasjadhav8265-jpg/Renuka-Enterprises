import { test } from "node:test";
import assert from "node:assert/strict";
import { escapeRegExp } from "./regex.js";

test("escapeRegExp leaves a plain string unchanged when used in a RegExp", () => {
  const escaped = escapeRegExp("Luminous");
  assert.equal(new RegExp(`^${escaped}$`, "i").test("Luminous"), true);
});

test("escapeRegExp neutralizes regex metacharacters instead of interpreting them", () => {
  // Without escaping, "." matches any character — "Luminous" would match "L.minous".
  const escaped = escapeRegExp("L.minous");
  assert.equal(new RegExp(`^${escaped}$`, "i").test("Luminous"), false);
  assert.equal(new RegExp(`^${escaped}$`, "i").test("L.minous"), true);
});

test("escapeRegExp defuses a classic ReDoS pattern into a literal string", () => {
  const malicious = "(a+)+$";
  const escaped = escapeRegExp(malicious);
  // Proof it's treated as literal text, not a catastrophic-backtracking
  // pattern: it only matches the exact string "(a+)+$", nothing else.
  const pattern = new RegExp(`^${escaped}$`, "i");
  assert.equal(pattern.test(malicious), true);
  assert.equal(pattern.test("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa!"), false);
});

test("escapeRegExp handles every special character it claims to", () => {
  const special = ".*+?^${}()|[]\\";
  const escaped = escapeRegExp(special);
  assert.equal(new RegExp(`^${escaped}$`).test(special), true);
});
