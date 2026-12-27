import { Address } from "../models/Address.js";
import { computeDrivingDistance } from "./mapsService.js";
import { getBusinessSettings } from "./businessSettingsService.js";

export class DeliveryError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "DeliveryError";
    this.statusCode = statusCode;
  }
}

/**
 * Pricing knobs, now admin-editable (Phase 9's BusinessSettings model) —
 * previously env-var placeholders (see docs/EXTERNAL_SERVICES_AND_COSTS.md
 * for why they started that way). Async because it's a DB read now, unlike
 * before; calculateDeliveryFee() below stays a plain synchronous function
 * either way, so it's still unit-tested with a plain settings object.
 */
export async function getDeliverySettings() {
  const settings = await getBusinessSettings();
  return {
    baseFee: settings.deliveryBaseFee,
    perKmFee: settings.deliveryPerKmFee,
    freeKm: settings.deliveryFreeKm,
    maxServiceKm: settings.deliveryMaxServiceKm,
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

  const settings = await getDeliverySettings();
  const { withinServiceArea, fee } = calculateDeliveryFee(distanceKm, settings);

  return {
    distanceKm: Math.round(distanceKm * 10) / 10,
    durationMinutes,
    withinServiceArea,
    fee,
  };
}

