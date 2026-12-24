import { apiFetch } from "./apiClient.js";

export function estimateDeliveryRequest(addressId, token) {
  return apiFetch("/delivery/estimate", { method: "POST", body: { addressId }, token });
}
