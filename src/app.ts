import express from "express";
import authRoutes from "./modules/auth/auth.router";
import userRoutes from "./modules/users/user.router";
import { errorHandler } from "./common/middlewares/error.middleware";
import itemRoutes from "./modules/items/item.router";
import bookingRouter from "./modules/booking/booking.router";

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

// Error handler (must be last)
app.use(errorHandler);

export default app;
