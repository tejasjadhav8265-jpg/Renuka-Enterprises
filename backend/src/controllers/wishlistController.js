import * as wishlistService from "../services/wishlistService.js";
import { WishlistError } from "../services/wishlistService.js";

function handleWishlistError(res, error) {
  if (error instanceof WishlistError) {
    return res.status(error.statusCode).json({ error: error.message });
  }
  console.error(error);
  return res.status(500).json({ error: "Something went wrong. Please try again." });
}

export async function getWishlistHandler(req, res) {
  try {
    const wishlist = await wishlistService.getWishlist(req.user.sub);
    res.status(200).json({ wishlist });
  } catch (error) {
    handleWishlistError(res, error);
  }
}

export async function addToWishlistHandler(req, res) {
  try {
    const wishlist = await wishlistService.addToWishlist(req.user.sub, req.params.productId);
    res.status(200).json({ wishlist });
  } catch (error) {
    handleWishlistError(res, error);
  }
}

export async function removeFromWishlistHandler(req, res) {
  try {
    const wishlist = await wishlistService.removeFromWishlist(req.user.sub, req.params.productId);
    res.status(200).json({ wishlist });
  } catch (error) {
    handleWishlistError(res, error);
  }
}
