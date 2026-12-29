/**
 * Run with: cd backend && node src/scripts/seedProducts.js
 *
 * Inserts (or updates, if a brand+modelName pair already exists) the
 * researched catalogue from productSeedData.js, then DELETES any product
 * in the database whose brand+modelName pair is no longer in that file.
 * productSeedData.js is the single source of truth for the whole catalogue
 * — this script makes the database match it exactly, not just add to it.
 *
 * This reconcile-and-delete behavior was added in Phase 13, when the owner
 * replaced the entire starter catalogue with a different set of real
 * products — before this, the script only ever inserted/updated and never
 * removed anything. If you ever want to ADD products without removing
 * others, don't use this script — insert them directly via the admin API
 * instead.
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

  // Safety guard: if productSeedData were ever accidentally emptied, this
  // must NOT be read as "remove everything" — skip the cleanup entirely
  // rather than wipe the whole catalogue from an empty file.
  let removed = 0;
  if (productSeedData.length > 0) {
    const keepPairs = new Set(productSeedData.map((entry) => `${entry.brand}::${entry.modelName}`));
    const allProducts = await Product.find({}, "brand modelName");
    const stale = allProducts.filter((p) => !keepPairs.has(`${p.brand}::${p.modelName}`));

    if (stale.length > 0) {
      console.log(
        `Removing ${stale.length} product(s) no longer in productSeedData.js: ${stale
          .map((p) => `${p.brand} ${p.modelName}`)
          .join(", ")}`
      );
      await Product.deleteMany({ _id: { $in: stale.map((p) => p._id) } });
      removed = stale.length;
    }
  }

  console.log(
    `Seed complete: ${created} created, ${updated} updated, ${removed} removed (${productSeedData.length} total now).`
  );
  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error("Seeding failed:", error);
  process.exit(1);
});
