import { apiFetch } from "./apiClient.js";

export function fetchAddressesRequest(token) {
  return apiFetch("/addresses", { token });
}

export function createAddressRequest(input, token) {
  return apiFetch("/addresses", { method: "POST", body: input, token });
}

export function updateAddressRequest(id, input, token) {
  return apiFetch(`/addresses/${id}`, { method: "PATCH", body: input, token });
}

export function deleteAddressRequest(id, token) {
  return apiFetch(`/addresses/${id}`, { method: "DELETE", token });
}

export function setDefaultAddressRequest(id, token) {
  return apiFetch(`/addresses/${id}/set-default`, { method: "POST", token });
}
