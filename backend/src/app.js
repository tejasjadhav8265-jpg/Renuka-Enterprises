import express from "express";
import cors from "cors";
import helmet from "helmet";
import healthRoutes from "./routes/healthRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import addressRoutes from "./routes/addressRoutes.js";
import deliveryRoutes from "./routes/deliveryRoutes.js";
import checkoutRoutes from "./routes/checkoutRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import webhookRoutes from "./routes/webhookRoutes.js";
import { generalLimiter, authLimiter } from "./middleware/rateLimiters.js";
import { jsonParseErrorHandler, finalErrorHandler } from "./middleware/errorHandler.js";
import { parseTrustProxyValue } from "./utils/trustProxy.js";

export function createApp() {
  const app = express();

  // Only set when TRUST_PROXY is configured (production, behind Render's
  // reverse proxy) — see utils/trustProxy.js and docs/DEPLOYMENT.md. Left
  // alone in development, where there is no proxy in front of the app.
  const trustProxyValue = parseTrustProxyValue(process.env.TRUST_PROXY);
  if (trustProxyValue !== undefined) {
    app.set("trust proxy", trustProxyValue);
  }

  // Sets standard security headers (and removes X-Powered-By) — see
  // docs/SECURITY.md for what this does and doesn't cover. Placed before
  // the webhook route below so its headers apply there too, even though
  // CORS (next) is a browser-only concern a server-to-server call from
  // Razorpay will never hit.
  app.use(helmet());

  // Mounted before express.json(): this route needs the raw request body
  // for webhook signature verification — see webhookRoutes.js.
  app.use("/api/webhooks", webhookRoutes);

  app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173" }));
  app.use(express.json());
  app.use(jsonParseErrorHandler);

  app.use("/api", generalLimiter);
  // Login/register have no other brute-force defense, unlike OTP (which
  // rate-limits itself per identifier) — see rateLimiters.js.
  app.use("/api/auth/login", authLimiter);
  app.use("/api/auth/register", authLimiter);

  app.use("/api/health", healthRoutes);
  app.use("/api/auth", authRoutes);
  app.use("/api/products", productRoutes);
  app.use("/api/wishlist", wishlistRoutes);
  app.use("/api/addresses", addressRoutes);
  app.use("/api/delivery", deliveryRoutes);
  app.use("/api/checkout", checkoutRoutes);
  app.use("/api/orders", orderRoutes);
  app.use("/api/admin", adminRoutes);

  app.use(finalErrorHandler);

  return app;
}
