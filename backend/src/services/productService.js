import { Product } from "../models/Product.js";
import { escapeRegExp } from "../utils/regex.js";

export class ProductError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "ProductError";
    this.statusCode = statusCode;
  }
}

const CATEGORIES = ["inverter", "battery", "solar"];

/** Pure validation — no DB access, so it's unit-testable on its own. */
export function validateProductInput({ brand, category, modelName, title }) {
  const errors = [];
  if (!brand || typeof brand !== "string" || !brand.trim()) {
    errors.push("Brand is required.");
  }
  if (!CATEGORIES.includes(category)) {
    errors.push(`Category must be one of: ${CATEGORIES.join(", ")}.`);
  }
  if (!modelName || typeof modelName !== "string" || !modelName.trim()) {
    errors.push("Model name is required.");
  }
  if (!title || typeof title !== "string" || !title.trim()) {
    errors.push("Title is required.");
  }
  return errors;
}

/** Pure decision: does this new price actually need a history entry? */
export function shouldRecordPriceChange(currentPrice, newPrice) {
  return currentPrice !== newPrice;
}

export async function listProducts({ category, brand, activeOnly = true } = {}) {
  const filter = {};
  if (category) filter.category = category;
  // escapeRegExp matters here: this filter is public and unauthenticated
  // (GET /api/products?brand=...) — without it, a crafted brand value like
  // "(a+)+$" would be a ReDoS that could hang the whole single-threaded
  // server, not just fail to match anything.
  if (brand) filter.brand = new RegExp(`^${escapeRegExp(brand)}$`, "i");
  if (activeOnly) filter.active = true;
  return Product.find(filter).sort({ brand: 1, category: 1, modelName: 1 }).lean();
}

export async function getProductById(id) {
  const product = await Product.findById(id);
  if (!product) {
    throw new ProductError("Product not found.", 404);
  }
  return product;
}

export async function createProduct(input) {
  const errors = validateProductInput(input);
  if (errors.length > 0) {
    throw new ProductError(errors.join(" "), 422);
  }
  return Product.create(input);
}

/** Generic field update — never touches sellingPrice (use setSellingPrice for that, so price history stays accurate). */
export async function updateProduct(id, updates) {
  const { sellingPrice, priceHistory, ...safeUpdates } = updates;
  const product = await getProductById(id);
  Object.assign(product, safeUpdates);
  await product.save();
  return product;
}

export async function setSellingPrice(id, sellingPrice) {
  if (typeof sellingPrice !== "number" || !Number.isFinite(sellingPrice) || sellingPrice <= 0) {
    throw new ProductError("sellingPrice must be a positive number.", 422);
  }
  const product = await getProductById(id);
  if (shouldRecordPriceChange(product.sellingPrice, sellingPrice)) {
    product.priceHistory.push({ sellingPrice, changedAt: new Date() });
    product.sellingPrice = sellingPrice;
    await product.save();
  }
  return product;
}

export async function verifyProduct(id, { note } = {}) {
  const product = await getProductById(id);
  product.verificationStatus = "verified";
  product.verifiedAt = new Date();
  if (note) product.verificationNote = note;
  await product.save();
  return product;
}

export async function markNeedsUpdate(id, { note } = {}) {
  const product = await getProductById(id);
  product.verificationStatus = "needs_update";
  if (note) product.verificationNote = note;
  await product.save();
  return product;
}
