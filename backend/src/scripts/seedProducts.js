/**
 * Run with: cd backend && node src/scripts/seedProducts.js
 *
 * Inserts (or updates, if a brand+modelName pair already exists) the
 * researched starter catalogue from productSeedData.js. Safe to re-run —
 * it upserts, so running it twice doesn't create duplicates.
 */
import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { Product } from "../models/Product.js";
import { productSeedData } from "./productSeedData.js";

async function seed() {
  await connectDB();

  let created = 0;
  let updated = 0;

  for (const entry of productSeedData) {
    const existed = await Product.exists({ brand: entry.brand, modelName: entry.modelName });
    await Product.findOneAndUpdate(
      { brand: entry.brand, modelName: entry.modelName },
      { $set: entry },
      { upsert: true }
    );
    if (existed) {
      updated += 1;
    } else {
      created += 1;
    }
  }

  console.log(`Seed complete: ${created} created, ${updated} updated (${productSeedData.length} total).`);
  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error("Seeding failed:", error);
  process.exit(1);
});
