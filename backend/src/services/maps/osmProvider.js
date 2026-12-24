import { MapsError } from "./mapsErrors.js";

/**
 * Default provider: free, no API key, no billing account. Trades real
 * driving-distance accuracy for zero setup cost — fine for a small local
 * business; see docs/GOOGLE_MAPS_SETUP.md for the opt-in, more-accurate
 * alternative once you're ready to add a Google Maps API key.
 */

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * One lookup against OpenStreetMap's free Nominatim service
 * (https://nominatim.openstreetmap.org). Returns null (not an error) when
 * nothing matches, so callers can try a less specific query next.
 */
async function queryNominatim(text) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(text)}`;

  let results;
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "RenukaEnterprisesApp/1.0 (delivery address lookup)" },
    });
    results = await response.json();
  } catch {
    throw new MapsError("Could not reach the map service. Try again shortly.", 502);
  }

  if (!Array.isArray(results) || results.length === 0) return null;
  return { lat: Number(results[0].lat), lng: Number(results[0].lon) };
}

/**
 * Real Indian addresses often name an informal locality/society (an
 * address's line1 or line2) that simply isn't in OpenStreetMap's data —
 * and combining an unrecognized locality with a recognized one in a single
 * free-text query can make Nominatim fail to match either. Rather than
 * rejecting a perfectly real address outright, this tries progressively
 * less specific versions of it, falling back toward city/PIN-code level —
 * and is honest about it via `precision`, rather than silently pretending
 * a city-level match is as precise as a street-level one.
 *
 * Nominatim's usage policy asks for roughly 1 request/second, so attempts
 * are spaced out rather than fired back-to-back.
 */
export async function geocodeAddress({ line1, line2, city, state, pincode }) {
  const country = "India";
  // Order matters, and was tuned against real failures, not guessed: the
  // full address with every field is tried first, but a shorter "line1,
  // city" or "line2, city" query often succeeds where the full address
  // doesn't — Nominatim's free-text parser can choke on a long chain of
  // components built around a locality name it doesn't recognize, even
  // when that same locality resolves fine on its own alongside just the
  // city name.
  const candidates = [
    { text: [line1, line2, city, state, pincode, country].filter(Boolean).join(", "), precision: "precise" },
    { text: [line1, city].filter(Boolean).join(", "), precision: "precise" },
    { text: [line2, city].filter(Boolean).join(", "), precision: "precise" },
    { text: [city, state, pincode, country].filter(Boolean).join(", "), precision: "approximate" },
  ];

  const tried = new Set();
  for (const candidate of candidates) {
    if (tried.has(candidate.text)) continue;
    tried.add(candidate.text);

    if (tried.size > 1) await sleep(1100);

    const match = await queryNominatim(candidate.text);
    if (match) return { ...match, precision: candidate.precision };
  }

  throw new MapsError(
    "Could not verify this address. Please check it for typos and try again.",
    422
  );
}

const EARTH_RADIUS_KM = 6371;
const toRadians = (degrees) => (degrees * Math.PI) / 180;

/**
 * Pure: straight-line ("as the crow flies") distance between two
 * lat/lng points, via the standard haversine formula. Unit-tested directly
 * with known coordinate pairs.
 */
export function haversineDistanceKm(origin, destination) {
  const dLat = toRadians(destination.lat - origin.lat);
  const dLng = toRadians(destination.lng - origin.lng);
  const lat1 = toRadians(origin.lat);
  const lat2 = toRadians(destination.lat);

  const a =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return EARTH_RADIUS_KM * 2 * Math.asin(Math.sqrt(a));
}

/**
 * No real road-routing data without Google (or an equivalent paid/self-hosted
 * service), so this approximates driving distance as straight-line distance
 * times a fixed correction factor (roads are never perfectly straight), and
 * duration from an assumed average speed. Both are placeholders the owner
 * can tune in `.env` — not a substitute for real traffic-aware routing.
 */
export async function computeDrivingDistance(origin, destination) {
  const roadFactor = Number(process.env.ROAD_DISTANCE_FACTOR ?? 1.3);
  const averageSpeedKmph = Number(process.env.AVERAGE_SPEED_KMPH ?? 25);

  const distanceKm = haversineDistanceKm(origin, destination) * roadFactor;
  const durationMinutes = Math.round((distanceKm / averageSpeedKmph) * 60);
  return { distanceKm, durationMinutes };
}
