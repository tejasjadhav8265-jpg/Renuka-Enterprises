import mongoose from "mongoose";

/**
 * Connects to MongoDB Atlas using MONGODB_URI from the environment.
 * Not called yet in Phase 1 — there are no models to persist. Phase 3 wires this
 * into src/index.js once real schemas exist.
 */
export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not set — add it to backend/.env");
  }
  await mongoose.connect(uri);
  console.log("MongoDB connected");
}
