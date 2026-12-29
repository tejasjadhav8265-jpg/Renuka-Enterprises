import "dotenv/config";
import { createApp } from "./app.js";
import { connectDB } from "./config/db.js";
import { razorpayKeyModeWarning } from "./utils/razorpayKeyMode.js";

const app = createApp();
const port = process.env.PORT || 5000;

async function start() {
  // Catches a real, costly mistake before it happens: a test-mode key
  // deployed to production (customers can't pay for real), or a live key
  // active somewhere it shouldn't be — see utils/razorpayKeyMode.js.
  const keyModeWarning = razorpayKeyModeWarning(process.env.RAZORPAY_KEY_ID, process.env.NODE_ENV);
  if (keyModeWarning) {
    console.warn(`WARNING: ${keyModeWarning}`);
  }

  try {
    await connectDB();
  } catch (error) {
    // The server still starts so /api/health stays reachable even if the
    // database is unreachable or unconfigured — but /api/auth/* will fail
    // until this is fixed. Fix MONGODB_URI in backend/.env and restart.
    console.error("MongoDB connection failed:", error.message);
    console.error("The server will start anyway, but auth routes will not work.");
  }

  app.listen(port, () => {
    console.log(`Renuka Enterprises backend listening on http://localhost:${port}`);
  });
}

start();
