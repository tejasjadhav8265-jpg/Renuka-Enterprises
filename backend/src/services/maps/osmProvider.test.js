import { test } from "node:test";
import assert from "node:assert/strict";
import { haversineDistanceKm } from "./osmProvider.js";

test("haversineDistanceKm returns 0 for the same point", () => {
  const point = { lat: 19.9938, lng: 73.7894 };
  assert.equal(haversineDistanceKm(point, point), 0);
});

test("haversineDistanceKm gives a plausible real-world distance (Nashik to Mumbai)", () => {
  const nashik = { lat: 19.9975, lng: 73.7898 };
  const mumbai = { lat: 19.076, lng: 72.8777 };
  const distanceKm = haversineDistanceKm(nashik, mumbai);
  // Real straight-line distance is ~130km; allow a wide margin since this
  // just guards against a badly broken formula, not pinpoint accuracy.
  assert.ok(distanceKm > 100 && distanceKm < 160, `expected ~130km, got ${distanceKm}`);
});
