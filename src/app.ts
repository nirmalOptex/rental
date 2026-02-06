import express from "express";
import authRoutes from "./modules/auth/auth.router";
import userRoutes from "./modules/users/user.router";
import { errorHandler } from "./common/middlewares/error.middleware";
import itemRoutes from "./modules/items/item.router";
import bookingRouter from "./modules/booking/booking.router";
import { expireOldBookings } from "./common/utils/booking-expiry";

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Debug middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path} - Body:`, req.body);
  next();
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/items", itemRoutes);
app.use("/api/bookings", bookingRouter);

// Optional: Auto-expire HOLD bookings every minute
setInterval(async () => {
  try {
    const count = await expireOldBookings();
    if (count > 0) {
      console.log(`[Booking Cleanup] Expired ${count} expired HOLD bookings`);
    }
  } catch (error) {
    console.error("[Booking Cleanup Error]", error);
  }
}, 60000); // Every 60 seconds

// Error handler (must be last)
app.use(errorHandler);

export default app;
