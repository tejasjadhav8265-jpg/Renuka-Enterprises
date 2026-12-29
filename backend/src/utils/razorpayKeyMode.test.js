import { test } from "node:test";
import assert from "node:assert/strict";
import { detectRazorpayKeyMode, razorpayKeyModeWarning } from "./razorpayKeyMode.js";

test("detectRazorpayKeyMode reads the standard Razorpay key prefixes", () => {
  assert.equal(detectRazorpayKeyMode("rzp_test_abc123"), "test");
  assert.equal(detectRazorpayKeyMode("rzp_live_abc123"), "live");
  assert.equal(detectRazorpayKeyMode("something_else"), "unknown");
  assert.equal(detectRazorpayKeyMode(undefined), null);
  assert.equal(detectRazorpayKeyMode(""), null);
});

test("razorpayKeyModeWarning warns on a test key in production", () => {
  const warning = razorpayKeyModeWarning("rzp_test_abc123", "production");
  assert.match(warning, /TEST-mode key/);
  assert.match(warning, /production/);
});

test("razorpayKeyModeWarning warns on a live key outside production", () => {
  const warning = razorpayKeyModeWarning("rzp_live_abc123", "development");
  assert.match(warning, /LIVE-mode key/);
});

test("razorpayKeyModeWarning is silent for the correct, matching combinations", () => {
  assert.equal(razorpayKeyModeWarning("rzp_live_abc123", "production"), null);
  assert.equal(razorpayKeyModeWarning("rzp_test_abc123", "development"), null);
  assert.equal(razorpayKeyModeWarning("rzp_test_abc123", undefined), null);
});

test("razorpayKeyModeWarning is silent when no key is configured at all", () => {
  assert.equal(razorpayKeyModeWarning(undefined, "production"), null);
  assert.equal(razorpayKeyModeWarning("", "production"), null);
});
