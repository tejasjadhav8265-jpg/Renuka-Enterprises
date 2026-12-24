import { apiFetch } from "./apiClient.js";

export function createOrderRequest(input, token) {
  return apiFetch("/orders", { method: "POST", body: input, token });
}

export function verifyPaymentRequest(orderId, input, token) {
  return apiFetch(`/orders/${orderId}/verify-payment`, { method: "POST", body: input, token });
}

export function retryPaymentRequest(orderId, token) {
  return apiFetch(`/orders/${orderId}/retry-payment`, { method: "POST", token });
}

export function listOrdersRequest(token) {
  return apiFetch("/orders", { token });
}

export function getOrderRequest(orderId, token) {
  return apiFetch(`/orders/${orderId}`, { token });
}
