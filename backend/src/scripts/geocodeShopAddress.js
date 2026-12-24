import "dotenv/config";
import { geocodeAddress } from "../services/mapsService.js";

// Kept here, not imported from the frontend's business.js, since this script
// has no reason to depend on the frontend package. Copy any change to the
// shop's address from frontend/src/config/business.js into this line too.
const SHOP_ADDRESS = "532, Sarda Cir, Shingada Talav, Koknipura, Nashik, Maharashtra 422001, India";

async function run() {
  console.log(`Geocoding: ${SHOP_ADDRESS}`);
  const { lat, lng } = await geocodeAddress(SHOP_ADDRESS);
  console.log(`\nSHOP_LATITUDE=${lat}`);
  console.log(`SHOP_LONGITUDE=${lng}`);
  console.log("\nPaste these two lines into backend/.env, replacing the existing values.");
}

run().catch((error) => {
  console.error("Geocoding failed:", error.message);
  process.exit(1);
});
