import { Router } from "express";
import { BookingController } from "./booking.controller";
import { authMiddleware } from "../../common/middlewares/auth.middleware";
import { autoExpireBookingsMiddleware } from "../../common/utils/booking-expiry";

const router = Router();

// Auto-expire old HOLD bookings before processing any booking request
router.use(autoExpireBookingsMiddleware);

router.post("/", authMiddleware, BookingController.requestBooking);
router.patch("/:id/confirm", authMiddleware, BookingController.confirmBooking);
router.patch("/:id/cancel", authMiddleware, BookingController.cancelBooking);

router.get("/me", authMiddleware, BookingController.getMyBookings);

router.get("/:id", authMiddleware, BookingController.getOneBooking);

export default router;
