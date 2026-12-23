import { apiFetch } from "./apiClient.js";

export function registerRequest(payload) {
  return apiFetch("/auth/register", { method: "POST", body: payload });
}

export function loginRequest(payload) {
  return apiFetch("/auth/login", { method: "POST", body: payload });
}

export function googleAuthRequest(idToken) {
  return apiFetch("/auth/google", { method: "POST", body: { idToken } });
}

export function fetchMeRequest(token) {
  return apiFetch("/auth/me", { token });
}

export function requestOtpRequest(channel, token) {
  return apiFetch("/auth/otp/request", { method: "POST", body: { channel }, token });
}

export function verifyOtpRequest(channel, code, token) {
  return apiFetch("/auth/otp/verify", { method: "POST", body: { channel, code }, token });
}

export function updateMobileRequest(mobile, token) {
  return apiFetch("/auth/profile/mobile", { method: "PATCH", body: { mobile }, token });
}
