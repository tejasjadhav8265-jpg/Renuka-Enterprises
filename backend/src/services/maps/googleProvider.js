import { MapsError } from "./mapsErrors.js";

/**
 * Opt-in: needs GOOGLE_MAPS_API_KEY (and billing enabled on the Google
 * Cloud project it belongs to — see docs/GOOGLE_MAPS_SETUP.md). Gives real
 * driving distance/time instead of osmProvider's straight-line estimate.
 */
function requireApiKey() {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) {
    throw new MapsError(
      "MAPS_PROVIDER=google but GOOGLE_MAPS_API_KEY is unset — see docs/GOOGLE_MAPS_SETUP.md.",
      503
    );
  }
  return key;
}

/**
 * Turns a free-text address into coordinates via Google's Geocoding API.
 * Thrown on anything but a clean single match — a vague or unrecognized
 * address should surface as "please check this address," not silently
 * geocode to the wrong place. Google's geocoder handles messy, informal
 * Indian addresses well enough on its own that it doesn't need
 * osmProvider's query-simplifying fallback chain.
 */
export async function geocodeAddress({ line1, line2, city, state, pincode }) {
  const key = requireApiKey();
  const addressText = [line1, line2, city, state, pincode, "India"].filter(Boolean).join(", ");
  const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(addressText)}&key=${key}`;

  let data;
  try {
    const response = await fetch(url);
    data = await response.json();
  } catch {
    throw new MapsError("Could not reach the map service. Try again shortly.", 502);
  }

  if (data.status !== "OK" || !data.results?.length) {
    throw new MapsError(
      "Could not verify this address. Please check it for typos and try again.",
      422
    );
  }

  const { lat, lng } = data.results[0].geometry.location;
  return { lat, lng, precision: "precise" };
}

/**
 * Real driving distance/time between two points via Google's Routes API
 * (the current recommended service — Distance Matrix API is the older,
 * being-superseded equivalent). Returns distance in km and duration in
 * whole minutes, rounded for display rather than false precision.
 */
export async function computeDrivingDistance(origin, destination) {
  const key = requireApiKey();

  let response;
  try {
    response = await fetch("https://routes.googleapis.com/directions/v2:computeRoutes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": "routes.duration,routes.distanceMeters",
      },
      body: JSON.stringify({
        origin: { location: { latLng: { latitude: origin.lat, longitude: origin.lng } } },
        destination: { location: { latLng: { latitude: destination.lat, longitude: destination.lng } } },
        travelMode: "DRIVE",
      }),
    });
  } catch {
    throw new MapsError("Could not reach the map service. Try again shortly.", 502);
  }

  const data = await response.json();
  const route = data.routes?.[0];
  if (!response.ok || !route) {
    throw new MapsError("Could not calculate a driving route to this address.", 502);
  }

  const distanceKm = route.distanceMeters / 1000;
  const durationMinutes = Math.round(parseInt(route.duration, 10) / 60);
  return { distanceKm, durationMinutes };
}
