import { Router } from "express";
import {
  listAddressesHandler,
  createAddressHandler,
  updateAddressHandler,
  deleteAddressHandler,
  setDefaultAddressHandler,
} from "../controllers/addressController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requireDb } from "../middleware/requireDb.js";

const router = Router();

router.use(requireDb);
router.use(requireAuth); // addresses are always tied to an account

router.get("/", listAddressesHandler);
router.post("/", createAddressHandler);
router.patch("/:id", updateAddressHandler);
router.delete("/:id", deleteAddressHandler);
router.post("/:id/set-default", setDefaultAddressHandler);

export default router;
