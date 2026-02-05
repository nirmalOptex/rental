import { Router } from "express";
import { UserController, ItemController } from "./user.controller";
import { authMiddleware } from "../../common/middlewares/auth.middleware";
import { authorize } from "../../common/middlewares/role.middleware";
import { UserRole } from "./user.entity";

const router = Router();

router.get("/me", authMiddleware, UserController.me);
router.post(
  "/items",
  authMiddleware,
  authorize(UserRole.OWNER),
  ItemController.create,
);

export default router;
