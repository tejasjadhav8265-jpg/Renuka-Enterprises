import { MapsError } from "./mapsErrors.js";

/**
 * Default provider: free, no API key, no billing account. Trades real
 * driving-distance accuracy for zero setup cost — fine for a small local
 * business; see docs/GOOGLE_MAPS_SETUP.md for the opt-in, more-accurate
 * alternative once you're ready to add a Google Maps API key.
 */

/**
 * Geocoding via OpenStreetMap's free Nominatim service
 * (https://nominatim.openstreetmap.org). Its usage policy requires a
 * descriptive User-Agent and asks that callers stay under ~1 request/second
 * — both naturally satisfied here, since addresses are only geocoded one
 * at a time when a customer saves one, not in bulk.
 */
export async function geocodeAddress(addressText) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(addressText)}`;

  let results;
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "RenukaEnterprisesApp/1.0 (delivery address lookup)" },
    });
    results = await response.json();
  } catch {
    throw new MapsError("Could not reach the map service. Try again shortly.", 502);
  }

  if (!Array.isArray(results) || results.length === 0) {
    throw new MapsError(
      "Could not verify this address. Please check it for typos and try again.",
      422
    );
  }

  return { lat: Number(results[0].lat), lng: Number(results[0].lon) };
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
