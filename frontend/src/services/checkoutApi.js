import { apiFetch } from "./apiClient.js";

export function requestCheckoutOtpRequest(token) {
  return apiFetch("/checkout/otp/request", { method: "POST", token });
}
