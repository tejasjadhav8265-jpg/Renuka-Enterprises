import { test } from "node:test";
import assert from "node:assert/strict";
import {
  isValidEmail,
  isValidMobile,
  isValidPassword,
  validateRegistration,
} from "./validators.js";

test("isValidEmail", () => {
  assert.equal(isValidEmail("owner@renuka.example"), true);
  assert.equal(isValidEmail("not-an-email"), false);
  assert.equal(isValidEmail(""), false);
});

test("isValidMobile (Indian 10-digit, starts 6-9)", () => {
  assert.equal(isValidMobile("9860382531"), true);
  assert.equal(isValidMobile("1234567890"), false); // starts with 1
  assert.equal(isValidMobile("98603825"), false); // too short
});

test("isValidPassword (min 8 chars)", () => {
  assert.equal(isValidPassword("short"), false);
  assert.equal(isValidPassword("longenough"), true);
});

test("validateRegistration collects all problems at once", () => {
  const errors = validateRegistration({
    name: "A",
    email: "bad-email",
    mobile: "123",
    password: "short",
  });
  assert.equal(errors.length, 4);
});

test("validateRegistration returns no errors for valid input", () => {
  const errors = validateRegistration({
    name: "Shivaji Jadhav",
    email: "owner@renuka.example",
    mobile: "9860382531",
    password: "longenoughpassword",
  });
  assert.deepEqual(errors, []);
});
