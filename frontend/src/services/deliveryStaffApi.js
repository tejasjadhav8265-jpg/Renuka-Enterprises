import { apiFetch } from "./apiClient.js";

// For the delivery-person dashboard (Phase 10) — not to be confused with
// deliveryApi.js, which is the *delivery-fee estimate* API from Phase 7.
export function fetchAssignedOrdersRequest(token) {
  return apiFetch("/orders/delivery", { token });
}

export function updateAssignedOrderStatusRequest(orderId, input, token) {
  return apiFetch(`/orders/delivery/${orderId}/status`, { method: "PATCH", body: input, token });
}

export function completeInstallationAsDeliveryRequest(orderId, token) {
  return apiFetch(`/orders/delivery/${orderId}/installation/complete`, { method: "POST", token });
}
