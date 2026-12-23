import { test } from "node:test";
import assert from "node:assert/strict";
import { decideGoogleAuthAction } from "./googleAuthDecision.js";

test("returns 'login' when a user with this googleId already exists", () => {
  const existingByGoogleId = { _id: "u1", googleId: "g1" };
  const result = decideGoogleAuthAction({ existingByGoogleId, existingByEmail: null });
  assert.equal(result.action, "login");
  assert.equal(result.user, existingByGoogleId);
});

test("returns 'link' when the email matches an existing, already-verified account", () => {
  const existingByEmail = { _id: "u2", emailVerified: true };
  const result = decideGoogleAuthAction({ existingByGoogleId: null, existingByEmail });
  assert.equal(result.action, "link");
  assert.equal(result.user, existingByEmail);
});

test("returns 'conflict' when the email matches an existing but UNverified account", () => {
  // Security case: an attacker could have registered the victim's email with
  // a password of their own choosing, without ever controlling that inbox —
  // emailVerified would stay false forever for them. Auto-linking here would
  // let that attacker's password keep working on what's now the real
  // owner's Google-authenticated account.
  const existingByEmail = { _id: "u3", emailVerified: false };
  const result = decideGoogleAuthAction({ existingByGoogleId: null, existingByEmail });
  assert.equal(result.action, "conflict");
});

test("returns 'create' when neither googleId nor email matches anything", () => {
  const result = decideGoogleAuthAction({ existingByGoogleId: null, existingByEmail: null });
  assert.equal(result.action, "create");
});

test("prefers 'login' over 'link'/'conflict' when both googleId and email happen to match", () => {
  const existingByGoogleId = { _id: "u1", googleId: "g1" };
  const existingByEmail = { _id: "u1", emailVerified: false };
  const result = decideGoogleAuthAction({ existingByGoogleId, existingByEmail });
  assert.equal(result.action, "login");
});
