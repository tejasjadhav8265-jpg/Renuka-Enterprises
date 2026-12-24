import { Router } from "express";
import { requestCheckoutOtpHandler } from "../controllers/checkoutController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requireDb } from "../middleware/requireDb.js";
import { createRateLimiter } from "../middleware/rateLimit.js";

const router = Router();

router.use(requireDb);
router.use(requireAuth);

const otpRequestLimiter = createRateLimiter({ windowMs: 60 * 60 * 1000, max: 20 });

router.post("/otp/request", otpRequestLimiter, requestCheckoutOtpHandler);

export default router;
