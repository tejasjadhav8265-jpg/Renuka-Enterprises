/**
 * Run with: cd backend && node src/scripts/promoteToAdmin.js your@email.com
 *
 * There's no UI for this on purpose — the very first admin account can't be
 * created through the admin dashboard, since the dashboard itself requires
 * an admin to already exist. This script is the one-time bootstrap step;
 * once you have one admin account, you could add an "invite another admin"
 * feature to the dashboard later if the business ever needs more than one.
 */
import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { User } from "../models/User.js";

async function run() {
  const email = process.argv[2];
  if (!email) {
    console.error("Usage: node src/scripts/promoteToAdmin.js your@email.com");
    process.exit(1);
  }

  await connectDB();

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user) {
    console.error(`No user found with email "${email}". Register that account first, then run this again.`);
    process.exit(1);
  }

  if (user.role === "admin") {
    console.log(`${user.email} is already an admin.`);
  } else {
    user.role = "admin";
    await user.save();
    console.log(`${user.email} is now an admin. Log out and back in on the site to get a fresh token with this role.`);
  }
}

run()
  .catch((error) => {
    console.error("Failed:", error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.connection.close());
