import { Address } from "../models/Address.js";
import { geocodeAddress } from "./mapsService.js";

export class AddressError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "AddressError";
    this.statusCode = statusCode;
  }
}

// Indian PIN codes: 6 digits, first digit never 0.
export function isValidPincode(pincode) {
  return /^[1-9][0-9]{5}$/.test(pincode ?? "");
}

export function validateAddressInput(input) {
  if (!input.line1?.trim()) return { valid: false, reason: "Address line 1 is required." };
  if (!input.city?.trim()) return { valid: false, reason: "City is required." };
  if (!input.state?.trim()) return { valid: false, reason: "State is required." };
  if (!isValidPincode(input.pincode)) return { valid: false, reason: "Enter a valid 6-digit PIN code." };
  return { valid: true };
}

function fullAddressText(input) {
  return [input.line1, input.line2, input.city, input.state, input.pincode, "India"]
    .filter(Boolean)
    .join(", ");
}

export async function listAddresses(userId) {
  return Address.find({ user: userId }).sort({ isDefault: -1, createdAt: -1 });
}

export async function createAddress(userId, input) {
  const check = validateAddressInput(input);
  if (!check.valid) throw new AddressError(check.reason);

  const { lat, lng } = await geocodeAddress(fullAddressText(input));

  if (input.isDefault) {
    await Address.updateMany({ user: userId }, { $set: { isDefault: false } });
  }

  return Address.create({
    user: userId,
    label: input.label?.trim() || "Home",
    line1: input.line1.trim(),
    line2: input.line2?.trim(),
    city: input.city.trim(),
    state: input.state.trim(),
    pincode: input.pincode.trim(),
    lat,
    lng,
    isDefault: Boolean(input.isDefault),
  });
}

export async function updateAddress(userId, addressId, updates) {
  const address = await Address.findOne({ _id: addressId, user: userId });
  if (!address) throw new AddressError("Address not found.", 404);

  const merged = {
    label: updates.label ?? address.label,
    line1: updates.line1 ?? address.line1,
    line2: updates.line2 ?? address.line2,
    city: updates.city ?? address.city,
    state: updates.state ?? address.state,
    pincode: updates.pincode ?? address.pincode,
  };
  const check = validateAddressInput(merged);
  if (!check.valid) throw new AddressError(check.reason);

  const addressTextChanged =
    merged.line1 !== address.line1 ||
    merged.line2 !== address.line2 ||
    merged.city !== address.city ||
    merged.state !== address.state ||
    merged.pincode !== address.pincode;

  if (addressTextChanged) {
    const { lat, lng } = await geocodeAddress(fullAddressText(merged));
    address.lat = lat;
    address.lng = lng;
  }

  Object.assign(address, merged);
  await address.save();
  return address;
}

export async function deleteAddress(userId, addressId) {
  const result = await Address.deleteOne({ _id: addressId, user: userId });
  if (result.deletedCount === 0) throw new AddressError("Address not found.", 404);
}

export async function setDefaultAddress(userId, addressId) {
  const address = await Address.findOne({ _id: addressId, user: userId });
  if (!address) throw new AddressError("Address not found.", 404);

  await Address.updateMany({ user: userId }, { $set: { isDefault: false } });
  address.isDefault = true;
  await address.save();
  return address;
}
