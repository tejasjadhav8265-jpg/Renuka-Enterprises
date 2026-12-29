import { test } from "node:test";
import assert from "node:assert/strict";
import { parseTrustProxyValue } from "./trustProxy.js";

test("parseTrustProxyValue returns undefined when unset (leave Express's default alone)", () => {
  assert.equal(parseTrustProxyValue(undefined), undefined);
  assert.equal(parseTrustProxyValue(""), undefined);
});

test("parseTrustProxyValue parses true/false as real booleans", () => {
  assert.equal(parseTrustProxyValue("true"), true);
  assert.equal(parseTrustProxyValue("false"), false);
});

test("parseTrustProxyValue parses a numeric string as a real number (hop count)", () => {
  assert.equal(parseTrustProxyValue("1"), 1);
  assert.equal(parseTrustProxyValue("2"), 2);
  assert.equal(typeof parseTrustProxyValue("1"), "number");
});

test("parseTrustProxyValue passes through a non-numeric string (IP/subnet) unchanged", () => {
  assert.equal(parseTrustProxyValue("127.0.0.1"), "127.0.0.1");
  assert.equal(parseTrustProxyValue("loopback"), "loopback");
});
