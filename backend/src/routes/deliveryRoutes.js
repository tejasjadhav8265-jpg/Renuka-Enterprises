import { Router } from "express";
import { estimateDeliveryHandler } from "../controllers/deliveryController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requireDb } from "../middleware/requireDb.js";

const router = Router();

router.use(requireDb);
router.use(requireAuth);

router.post("/estimate", estimateDeliveryHandler);

export default router;
