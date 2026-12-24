import { MapsError } from "./maps/mapsErrors.js";
import * as osmProvider from "./maps/osmProvider.js";
import * as googleProvider from "./maps/googleProvider.js";

export { MapsError };

/**
 * Two interchangeable ways to turn an address into coordinates and a
 * distance, both exposing the same geocodeAddress()/computeDrivingDistance()
 * shape — picked by MAPS_PROVIDER, same pattern as EMAIL_PROVIDER/
 * SMS_PROVIDER in notificationService.js. "osm" (default) is free and needs
 * no setup; "google" is more accurate but needs a billed API key.
 */
const providers = {
  osm: osmProvider,
  google: googleProvider,
};

function getProvider() {
  const name = process.env.MAPS_PROVIDER || "osm";
  const provider = providers[name];
  if (!provider) {
    throw new MapsError(`Unknown MAPS_PROVIDER "${name}". Valid options: ${Object.keys(providers).join(", ")}.`, 500);
  }
  return provider;
}

export function geocodeAddress(addressText) {
  return getProvider().geocodeAddress(addressText);
}

export function computeDrivingDistance(origin, destination) {
  return getProvider().computeDrivingDistance(origin, destination);
}
