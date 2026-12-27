import { Router } from "express";
import {
  listProductsHandler,
  listAllProductsHandler,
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
// Declared before "/:id" — otherwise Express would read "admin" as an id.
// Unlike the public list above, this includes inactive/unverified products
// too, so the dashboard (Phase 9) can manage the whole catalogue, not just
// what customers currently see.
router.get("/admin", requireAuth, requireRole("admin"), listAllProductsHandler);
router.get("/:id", getProductHandler);

// Everything below changes the catalogue — admin only. Phase 9 adds the
// dashboard UI that actually calls these; the access control has been real
// since Phase 5.
router.post("/", requireAuth, requireRole("admin"), createProductHandler);
router.patch("/:id", requireAuth, requireRole("admin"), updateProductHandler);
router.patch("/:id/price", requireAuth, requireRole("admin"), setPriceHandler);
router.post("/:id/verify", requireAuth, requireRole("admin"), verifyProductHandler);
router.post("/:id/needs-update", requireAuth, requireRole("admin"), markNeedsUpdateHandler);

export default router;
