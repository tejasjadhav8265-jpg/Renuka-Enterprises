import { test } from "node:test";
import assert from "node:assert/strict";
import { containsProduct } from "./wishlistService.js";

test("containsProduct finds a matching id among string ids", () => {
  const wishlist = ["64a1f0000000000000000001", "64a1f0000000000000000002"];
  assert.equal(containsProduct(wishlist, "64a1f0000000000000000002"), true);
});

test("containsProduct returns false when the id isn't present", () => {
  const wishlist = ["64a1f0000000000000000001"];
  assert.equal(containsProduct(wishlist, "64a1f0000000000000000099"), false);
});

test("containsProduct matches a Mongoose-ObjectId-like object by its string form", () => {
  const fakeObjectId = { toString: () => "64a1f0000000000000000001" };
  const wishlist = [fakeObjectId];
  assert.equal(containsProduct(wishlist, "64a1f0000000000000000001"), true);
});

test("containsProduct on an empty wishlist is always false", () => {
  assert.equal(containsProduct([], "64a1f0000000000000000001"), false);
});
