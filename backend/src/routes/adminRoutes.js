import { Router } from "express";
import {
  getSettingsHandler,
  updateSettingsHandler,
  listCustomersHandler,
  listAuditLogHandler,
} from "../controllers/adminController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";
import { requireDb } from "../middleware/requireDb.js";

const router = Router();

router.use(requireDb);
router.use(requireAuth);
router.use(requireRole("admin"));

router.get("/settings", getSettingsHandler);
router.patch("/settings", updateSettingsHandler);
router.get("/customers", listCustomersHandler);
router.get("/audit-log", listAuditLogHandler);

export default router;
