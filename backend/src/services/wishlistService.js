import { User } from "../models/User.js";
import { Product } from "../models/Product.js";

export class WishlistError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "WishlistError";
    this.statusCode = statusCode;
  }
}

/**
 * Pure: does this wishlist (an array of ids, or Mongoose ObjectIds) already
 * contain productId? No DB access — testable without a real database.
 * Compares as strings because a raw ObjectId and the string form of the
 * same id aren't `===` to each other in JS.
 */
export function containsProduct(wishlist, productId) {
  const target = String(productId);
  return wishlist.some((id) => String(id) === target);
}

export async function getWishlist(userId) {
  const user = await User.findById(userId).populate("wishlist");
  if (!user) {
    throw new WishlistError("User not found.", 404);
  }
  return user.wishlist;
}

export async function addToWishlist(userId, productId) {
  const product = await Product.findById(productId);
  if (!product) {
    throw new WishlistError("Product not found.", 404);
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new WishlistError("User not found.", 404);
  }

  if (!containsProduct(user.wishlist, productId)) {
    user.wishlist.push(productId);
    await user.save();
  }
  await user.populate("wishlist");
  return user.wishlist;
}

export async function removeFromWishlist(userId, productId) {
  const user = await User.findById(userId);
  if (!user) {
    throw new WishlistError("User not found.", 404);
  }

  user.wishlist = user.wishlist.filter((id) => String(id) !== String(productId));
  await user.save();
  await user.populate("wishlist");
  return user.wishlist;
}
