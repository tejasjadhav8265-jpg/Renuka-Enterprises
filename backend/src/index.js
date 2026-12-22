import "dotenv/config";
import { createApp } from "./app.js";
import { connectDB } from "./config/db.js";

const app = createApp();
const port = process.env.PORT || 5000;

async function start() {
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
