import { Router } from "express";
import {
  createOrderHandler,
  verifyPaymentHandler,
  retryPaymentHandler,
  listOrdersHandler,
  getOrderHandler,
  listAllOrdersHandler,
  getOrderForAdminHandler,
  updateOrderStatusHandler,
} from "../controllers/orderController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";
import { requireDb } from "../middleware/requireDb.js";

const router = Router();

router.use(requireDb);
router.use(requireAuth);

// Declared before "/:id" — otherwise Express would read "admin" as an id.
router.get("/admin", requireRole("admin"), listAllOrdersHandler);
router.get("/admin/:id", requireRole("admin"), getOrderForAdminHandler);
router.patch("/admin/:id/status", requireRole("admin"), updateOrderStatusHandler);

router.get("/", listOrdersHandler);
router.post("/", createOrderHandler);
router.get("/:id", getOrderHandler);
router.post("/:id/verify-payment", verifyPaymentHandler);
router.post("/:id/retry-payment", retryPaymentHandler);

export default router;
