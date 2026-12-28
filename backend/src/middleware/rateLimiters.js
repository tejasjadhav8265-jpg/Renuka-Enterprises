import { rateLimit } from "express-rate-limit";

const WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MINUTES || 15) * 60 * 1000;

/**
 * Applied to every /api/* route — a blunt backstop against scraping and
 * general abuse. Generous on purpose: it should never get in the way of a
 * real shopper, only someone hammering the API.
 */
export const generalLimiter = rateLimit({
  windowMs: WINDOW_MS,
  limit: Number(process.env.RATE_LIMIT_MAX_GENERAL || 300),
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please try again later." },
});

/**
 * Applied only to login/register — these have no other brute-force defense
 * (unlike OTP, which already rate-limits itself per identifier in
 * otpService). Without this, an attacker could try passwords against a
 * known email as fast as the network allows.
 */
export const authLimiter = rateLimit({
  windowMs: WINDOW_MS,
  limit: Number(process.env.RATE_LIMIT_MAX_AUTH || 20),
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many attempts. Please wait a while before trying again." },
});
