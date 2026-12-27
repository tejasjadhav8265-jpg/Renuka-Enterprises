import { apiFetch } from "./apiClient.js";

// Products (admin) — reuses the same /products endpoints Phase 5 built,
// plus the admin-only listing that includes inactive/unverified products.
export function fetchAdminProductsRequest(token) {
  return apiFetch("/products/admin", { token });
}

export function createProductRequest(input, token) {
  return apiFetch("/products", { method: "POST", body: input, token });
}

export function updateProductRequest(id, input, token) {
  return apiFetch(`/products/${id}`, { method: "PATCH", body: input, token });
}

export function setProductPriceRequest(id, sellingPrice, token) {
  return apiFetch(`/products/${id}/price`, { method: "PATCH", body: { sellingPrice }, token });
}

export function verifyProductRequest(id, note, token) {
  return apiFetch(`/products/${id}/verify`, { method: "POST", body: { note }, token });
}

export function markProductNeedsUpdateRequest(id, note, token) {
  return apiFetch(`/products/${id}/needs-update`, { method: "POST", body: { note }, token });
}

// Orders (admin)
export function fetchAdminOrdersRequest({ orderStatus, paymentMethod } = {}, token) {
  const params = new URLSearchParams();
  if (orderStatus) params.set("orderStatus", orderStatus);
  if (paymentMethod) params.set("paymentMethod", paymentMethod);
  const query = params.toString();
  return apiFetch(`/orders/admin${query ? `?${query}` : ""}`, { token });
}

export function fetchAdminOrderRequest(id, token) {
  return apiFetch(`/orders/admin/${id}`, { token });
}

export function updateOrderStatusRequest(id, input, token) {
  return apiFetch(`/orders/admin/${id}/status`, { method: "PATCH", body: input, token });
}

export function assignOrderRequest(id, deliveryUserId, token) {
  return apiFetch(`/orders/admin/${id}/assign`, { method: "PATCH", body: { deliveryUserId }, token });
}

export function scheduleInstallationRequest(id, input, token) {
  return apiFetch(`/orders/admin/${id}/installation`, { method: "PATCH", body: input, token });
}

export function completeInstallationRequest(id, token) {
  return apiFetch(`/orders/admin/${id}/installation/complete`, { method: "POST", token });
}

// Delivery staff (admin manages who exists; the delivery-person dashboard
// itself — Phase 10 — uses deliveryStaffApi.js instead)
export function fetchDeliveryStaffRequest(token) {
  return apiFetch("/admin/staff", { token });
}

export function createDeliveryStaffRequest(input, token) {
  return apiFetch("/admin/staff", { method: "POST", body: input, token });
}

// Customers
export function fetchCustomersRequest(token) {
  return apiFetch("/admin/customers", { token });
}

// Business settings
export function fetchSettingsRequest(token) {
  return apiFetch("/admin/settings", { token });
}

export function updateSettingsRequest(input, token) {
  return apiFetch("/admin/settings", { method: "PATCH", body: input, token });
}

// Audit log
export function fetchAuditLogRequest(token) {
  return apiFetch("/admin/audit-log", { token });
}
