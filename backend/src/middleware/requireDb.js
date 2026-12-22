import mongoose from "mongoose";

/**
 * Without this, a DB-backed route would hang for ~30s (Mongoose's default
 * serverSelectionTimeoutMS) before failing when the database isn't
 * connected, instead of failing immediately. Apply this to any route that
 * touches a model.
 */
export function requireDb(req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ error: "Database is not connected. Try again shortly." });
  }
  next();
}
