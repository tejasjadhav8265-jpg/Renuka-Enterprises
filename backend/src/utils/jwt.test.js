import { test, before } from "node:test";
import assert from "node:assert/strict";
import { signToken, verifyToken } from "./jwt.js";

before(() => {
  process.env.JWT_SECRET = "test-secret-not-for-production";
  process.env.JWT_EXPIRES_IN = "1h";
});

test("signToken + verifyToken round-trip the user's id and role", () => {
  const fakeUser = { _id: { toString: () => "507f1f77bcf86cd799439011" }, role: "customer" };
  const token = signToken(fakeUser);
  const payload = verifyToken(token);
  assert.equal(payload.sub, "507f1f77bcf86cd799439011");
  assert.equal(payload.role, "customer");
});

test("verifyToken rejects a tampered token", () => {
  const fakeUser = { _id: { toString: () => "507f1f77bcf86cd799439011" }, role: "customer" };
  const token = signToken(fakeUser);
  const tampered = token.slice(0, -2) + "xx";
  assert.throws(() => verifyToken(tampered));
});

test("signToken throws a clear error when JWT_SECRET is missing", () => {
  const original = process.env.JWT_SECRET;
  delete process.env.JWT_SECRET;
  try {
    assert.throws(
      () => signToken({ _id: { toString: () => "x" }, role: "customer" }),
      /JWT_SECRET is not set/
    );
  } finally {
    process.env.JWT_SECRET = original;
  }
});
