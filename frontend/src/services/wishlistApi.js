import { apiFetch } from "./apiClient.js";

export function fetchWishlistRequest(token) {
  return apiFetch("/wishlist", { token });
}

export function addToWishlistRequest(productId, token) {
  return apiFetch(`/wishlist/${productId}`, { method: "POST", token });
}

export function removeFromWishlistRequest(productId, token) {
  return apiFetch(`/wishlist/${productId}`, { method: "DELETE", token });
}
