import { Router } from "express";
import { register, login, me, googleAuth } from "../controllers/authController.js";
import { requestOtpHandler, verifyOtpHandler } from "../controllers/otpController.js";
import { updateMobile } from "../controllers/profileController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requireDb } from "../middleware/requireDb.js";
import { createRateLimiter } from "../middleware/rateLimit.js";

const router = Router();

router.use(requireDb);

// Extra per-IP ceiling on top of otpService's own per-identifier cooldown —
// see middleware/rateLimit.js for why both layers exist.
const otpRequestLimiter = createRateLimiter({ windowMs: 60 * 60 * 1000, max: 20 });

router.post("/register", register);
router.post("/login", login);
router.post("/google", googleAuth);
router.get("/me", requireAuth, me);

router.post("/otp/request", requireAuth, otpRequestLimiter, requestOtpHandler);
router.post("/otp/verify", requireAuth, verifyOtpHandler);

router.patch("/profile/mobile", requireAuth, updateMobile);

export default router;
