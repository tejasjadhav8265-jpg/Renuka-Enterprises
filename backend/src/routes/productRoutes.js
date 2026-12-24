import { Router } from "express";
import {
  listProductsHandler,
  getProductHandler,
  createProductHandler,
  updateProductHandler,
  setPriceHandler,
  verifyProductHandler,
  markNeedsUpdateHandler,
} from "../controllers/productController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";
import { requireDb } from "../middleware/requireDb.js";

const router = Router();

router.use(requireDb);

// Public catalogue browsing (Phase 6 reads these) — no auth needed.
router.get("/", listProductsHandler);
router.get("/:id", getProductHandler);

// Everything below changes the catalogue — admin only. There's no admin UI
// yet (that's Phase 9); for now these are called via the seed script or
// directly, but the access control is real from day one, not deferred.
router.post("/", requireAuth, requireRole("admin"), createProductHandler);
router.patch("/:id", requireAuth, requireRole("admin"), updateProductHandler);
router.patch("/:id/price", requireAuth, requireRole("admin"), setPriceHandler);
router.post("/:id/verify", requireAuth, requireRole("admin"), verifyProductHandler);
router.post("/:id/needs-update", requireAuth, requireRole("admin"), markNeedsUpdateHandler);

export default router;
