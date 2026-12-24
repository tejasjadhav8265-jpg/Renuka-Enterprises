import { Address } from "../models/Address.js";
import { geocodeAddress, computeDrivingDistance } from "./mapsService.js";

export class DeliveryError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "DeliveryError";
    this.statusCode = statusCode;
  }
}

/**
 * Pricing knobs, read from the environment. These are placeholder values
 * the owner should review and adjust — not researched or fabricated
 * figures, just a plausible starting formula (see
 * docs/EXTERNAL_SERVICES_AND_COSTS.md). They'll move to an admin-editable
 * BusinessSettings model in Phase 9, same as frontend/src/config/business.js.
 */
export function getDeliverySettings() {
  return {
    baseFee: Number(process.env.DELIVERY_BASE_FEE ?? 100),
    perKmFee: Number(process.env.DELIVERY_PER_KM_FEE ?? 10),
    freeKm: Number(process.env.DELIVERY_FREE_KM ?? 5),
    maxServiceKm: Number(process.env.DELIVERY_MAX_SERVICE_KM ?? 40),
  };
}

/**
 * Pure: no DB/network access, so unit-testable with plain numbers. A
 * distance beyond `maxServiceKm` means "we don't deliver there" rather
 * than an ever-larger fee — Nashik-area service, not unlimited delivery.
 */
export function calculateDeliveryFee(distanceKm, settings) {
  if (distanceKm > settings.maxServiceKm) {
    return { withinServiceArea: false, fee: null };
  }
  const billableKm = Math.max(0, distanceKm - settings.freeKm);
  const fee = Math.round(settings.baseFee + billableKm * settings.perKmFee);
  return { withinServiceArea: true, fee };
}

function shopOrigin() {
  const lat = Number(process.env.SHOP_LATITUDE);
  const lng = Number(process.env.SHOP_LONGITUDE);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    throw new DeliveryError("The shop's own location isn't configured yet (SHOP_LATITUDE/SHOP_LONGITUDE).", 503);
  }
  return { lat, lng };
}

export async function estimateDeliveryForAddress(userId, addressId) {
  const address = await Address.findOne({ _id: addressId, user: userId });
  if (!address) {
    throw new DeliveryError("Address not found.", 404);
  }
  if (typeof address.lat !== "number" || typeof address.lng !== "number") {
    throw new DeliveryError("This address doesn't have verified coordinates yet.", 422);
  }

  const { distanceKm, durationMinutes } = await computeDrivingDistance(shopOrigin(), {
    lat: address.lat,
    lng: address.lng,
  });

  const settings = getDeliverySettings();
  const { withinServiceArea, fee } = calculateDeliveryFee(distanceKm, settings);

  return {
    distanceKm: Math.round(distanceKm * 10) / 10,
    durationMinutes,
    withinServiceArea,
    fee,
  };
}

// Re-exported so addressService can geocode without importing mapsService directly.
export { geocodeAddress };
