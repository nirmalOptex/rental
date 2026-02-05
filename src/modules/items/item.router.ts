import { Router } from "express";
import { ItemController } from "./item.controller";
import { authMiddleware } from "../../common/middlewares/auth.middleware";
import { authorize } from "../../common/middlewares/role.middleware";
import { UserRole } from "../users/user.entity";
import { asyncHandler } from "../../common/utils/async-handler";

const router = Router();

// Owner-only routes (must be defined before GET /:id to avoid conflicts)
router.post(
  "/",
  authMiddleware,
  authorize(UserRole.OWNER),
  asyncHandler(ItemController.create),
);
router.put(
  "/:id",
  authMiddleware,
  authorize(UserRole.OWNER),
  asyncHandler(ItemController.update),
);
router.delete(
  "/:id",
  authMiddleware,
  authorize(UserRole.OWNER),
  asyncHandler(ItemController.delete),
);

// Public routes (defined after specific routes)
router.get("/", asyncHandler(ItemController.getAll));
router.get("/:id", asyncHandler(ItemController.getOne));

export default router;
