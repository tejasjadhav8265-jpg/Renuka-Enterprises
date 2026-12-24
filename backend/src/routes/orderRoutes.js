import { Router } from "express";
import {
  createOrderHandler,
  verifyPaymentHandler,
  retryPaymentHandler,
  listOrdersHandler,
  getOrderHandler,
} from "../controllers/orderController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requireDb } from "../middleware/requireDb.js";

const router = Router();

router.use(requireDb);
router.use(requireAuth);

router.get("/", listOrdersHandler);
router.post("/", createOrderHandler);
router.get("/:id", getOrderHandler);
router.post("/:id/verify-payment", verifyPaymentHandler);
router.post("/:id/retry-payment", retryPaymentHandler);

export default router;
