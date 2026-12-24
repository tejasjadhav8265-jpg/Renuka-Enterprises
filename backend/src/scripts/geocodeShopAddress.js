import "dotenv/config";
import { geocodeAddress } from "../services/mapsService.js";

// Kept here, not imported from the frontend's business.js, since this script
// has no reason to depend on the frontend package. Copy any change to the
// shop's address from frontend/src/config/business.js into these fields too.
const SHOP_ADDRESS = {
  line1: "532, Sarda Cir",
  line2: "Shingada Talav, Koknipura",
  city: "Nashik",
  state: "Maharashtra",
  pincode: "422001",
};

async function run() {
  console.log(`Geocoding: ${Object.values(SHOP_ADDRESS).join(", ")}`);
  const { lat, lng, precision } = await geocodeAddress(SHOP_ADDRESS);
  console.log(`\nSHOP_LATITUDE=${lat}`);
  console.log(`SHOP_LONGITUDE=${lng}`);
  if (precision === "approximate") {
    console.log(
      "\nNote: this only matched at city/PIN-code level, not the exact street — " +
        "double-check these coordinates on a map before relying on them."
    );
  }
  console.log("\nPaste the two SHOP_ coordinate lines into backend/.env, replacing the existing values.");
}

run().catch((error) => {
  console.error("Geocoding failed:", error.message);
  process.exit(1);
});
