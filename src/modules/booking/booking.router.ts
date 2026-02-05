import { Router } from "express";
import { BookingController } from "./booking.controller";
import { authMiddleware } from "../../common/middlewares/auth.middleware";

const router = Router();

router.post("/", authMiddleware, BookingController.requestBooking);
router.patch("/:id/confirm", authMiddleware, BookingController.confirmBooking);
router.patch("/:id/cancel", authMiddleware, BookingController.cancelBooking);

router.get("/me", authMiddleware, BookingController.getMyBookings);

router.get("/:id", authMiddleware, BookingController.getOneBooking);

export default router;
