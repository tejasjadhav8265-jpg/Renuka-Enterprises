import express from "express";
import cors from "cors";
import healthRoutes from "./routes/healthRoutes.js";

export function createApp() {
  const app = express();

  app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173" }));
  app.use(express.json());

  app.use("/api/health", healthRoutes);

  return app;
}
