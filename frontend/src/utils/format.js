const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export function formatPrice(amount) {
  return inr.format(amount);
}

/** "capacityAh" -> "Capacity Ah", "warrantyMonths" -> "Warranty Months" — turns a specs object's camelCase keys into readable labels. */
export function humanizeSpecKey(key) {
  return key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^./, (c) => c.toUpperCase());
}

export const CATEGORY_LABELS = {
  inverter: "Inverter",
  battery: "Battery",
  solar: "Solar",
};

export const CATEGORY_LABELS_PLURAL = {
  inverter: "Inverters",
  battery: "Batteries",
  solar: "Solar",
};
