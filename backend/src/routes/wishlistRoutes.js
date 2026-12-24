import { Router } from "express";
import {
  getWishlistHandler,
  addToWishlistHandler,
  removeFromWishlistHandler,
} from "../controllers/wishlistController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requireDb } from "../middleware/requireDb.js";

const router = Router();

router.use(requireDb);
router.use(requireAuth); // every wishlist route needs a logged-in user — there's no "guest wishlist"

router.get("/", getWishlistHandler);
router.post("/:productId", addToWishlistHandler);
router.delete("/:productId", removeFromWishlistHandler);

export default router;
