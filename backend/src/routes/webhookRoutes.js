import { Router } from "express";
import express from "express";
import { handleRazorpayWebhook } from "../controllers/webhookController.js";
import { requireDb } from "../middleware/requireDb.js";

const router = Router();

// express.raw(), not express.json() — webhook signature verification needs
// the exact bytes Razorpay sent; re-serializing a parsed object could
// produce different bytes and always fail to verify. This route is
// mounted in app.js *before* the app-wide express.json(), so this is the
// only body parsing that ever runs for it. requireDb fails fast (a clean
// 503) if the database isn't connected, rather than hanging for ~30s and
// risking Razorpay's own delivery timeout — a non-2xx response here just
// makes Razorpay retry the delivery later, which is the correct outcome.
router.post(
  "/razorpay",
  express.raw({ type: "application/json" }),
  requireDb,
  handleRazorpayWebhook
);

export default router;
