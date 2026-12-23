import { test } from "node:test";
import assert from "node:assert/strict";
import { generateOtp, hashOtp, verifyOtp } from "./otp.js";

test("generateOtp produces a 6-digit zero-padded numeric string", () => {
  for (let i = 0; i < 20; i++) {
    const code = generateOtp();
    assert.equal(typeof code, "string");
    assert.equal(code.length, 6);
    assert.match(code, /^\d{6}$/);
  }
});

test("generateOtp is not hardcoded to one value", () => {
  const codes = new Set(Array.from({ length: 20 }, () => generateOtp()));
  assert.ok(codes.size > 1, "20 generated codes were all identical — randomness looks broken");
});

test("hashOtp produces a hash different from the original code", async () => {
  const hash = await hashOtp("123456");
  assert.notEqual(hash, "123456");
  assert.ok(hash.startsWith("$2"));
});

test("verifyOtp accepts the correct code", async () => {
  const hash = await hashOtp("123456");
  assert.equal(await verifyOtp("123456", hash), true);
});

test("verifyOtp rejects an incorrect code", async () => {
  const hash = await hashOtp("123456");
  assert.equal(await verifyOtp("999999", hash), false);
});
