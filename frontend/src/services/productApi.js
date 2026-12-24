import { apiFetch } from "./apiClient.js";

export function fetchProductsRequest({ category, brand } = {}) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (brand) params.set("brand", brand);
  const query = params.toString();
  return apiFetch(`/products${query ? `?${query}` : ""}`);
}

export function fetchProductRequest(id) {
  return apiFetch(`/products/${id}`);
}
