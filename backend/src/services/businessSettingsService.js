import { BusinessSettings } from "../models/BusinessSettings.js";

export class SettingsError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "SettingsError";
    this.statusCode = statusCode;
  }
}

const EDITABLE_FIELDS = [
  "deliveryBaseFee",
  "deliveryPerKmFee",
  "deliveryFreeKm",
  "deliveryMaxServiceKm",
];

/** Pure: checked before anything touches the database. */
export function validateSettingsUpdate(updates) {
  for (const key of EDITABLE_FIELDS) {
    if (updates[key] === undefined) continue;
    const value = Number(updates[key]);
    if (!Number.isFinite(value) || value < 0) {
      return { valid: false, reason: `${key} must be a non-negative number.` };
    }
  }
  return { valid: true };
}

/**
 * Creates the one settings document on first call, seeded from whatever the
 * DELIVERY_* env vars held at the time — so moving to this model doesn't
 * reset anyone's pricing back to generic defaults.
 */
export async function getBusinessSettings() {
  let settings = await BusinessSettings.findOne();
  if (!settings) {
    settings = await BusinessSettings.create({
      deliveryBaseFee: Number(process.env.DELIVERY_BASE_FEE ?? 100),
      deliveryPerKmFee: Number(process.env.DELIVERY_PER_KM_FEE ?? 10),
      deliveryFreeKm: Number(process.env.DELIVERY_FREE_KM ?? 5),
      deliveryMaxServiceKm: Number(process.env.DELIVERY_MAX_SERVICE_KM ?? 40),
    });
  }
  return settings;
}

export async function updateBusinessSettings(updates) {
  const check = validateSettingsUpdate(updates);
  if (!check.valid) throw new SettingsError(check.reason);

  const settings = await getBusinessSettings();
  for (const key of EDITABLE_FIELDS) {
    if (updates[key] !== undefined) settings[key] = Number(updates[key]);
  }
  await settings.save();
  return settings;
}
