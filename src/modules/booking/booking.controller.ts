import { Request, Response } from "express";
import { AppDataSource } from "../../config/data-source";
import { Booking, BookingStatus } from "./booking.entity";
import { Item } from "../items/items.entity";
import { User } from "../users/user.entity";
import { asyncHandler } from "../../common/utils/async-handler";

export class BookingController {
  static bookingRepo = AppDataSource.getRepository(Booking);
  static itemRepo = AppDataSource.getRepository(Item);
  static userRepo = AppDataSource.getRepository(User);

  // Helper: Check overlapping HOLD + CONFIRMED bookings
  private static async isDateOverlap(
    itemId: string,
    startDate: string,
    endDate: string,
  ) {
    const overlap = await BookingController.bookingRepo
      .createQueryBuilder("booking")
      .where("booking.itemId = :itemId", { itemId })
      .andWhere("booking.status IN (:...statuses)", {
        statuses: [BookingStatus.HOLD, BookingStatus.CONFIRMED],
      })
      .andWhere(
        "(booking.startDate <= :endDate AND booking.endDate >= :startDate)",
        { startDate, endDate },
      )
      .getOne();
    return !!overlap;
  }

  // Renter requests a booking (creates HOLD with 10-minute expiry)
  static requestBooking = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).userId;
    const renter = await BookingController.userRepo.findOneBy({ id: userId });
    if (!renter)
      return res.status(401).json({ success: false, message: "Unauthorized" });

    const { itemId, startDate, endDate, insurance } = req.body;
    const item = await BookingController.itemRepo.findOne({
      where: { id: itemId },
    });
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });

    // Check for overlapping HOLD + CONFIRMED bookings
    const overlap = await BookingController.isDateOverlap(
      itemId,
      startDate,
      endDate,
    );
    if (overlap)
      return res.status(400).json({
        success: false,
        message: "Item already booked for these dates",
      });

    // Calculate totalPrice (daily)
    const days =
      (new Date(endDate).getTime() - new Date(startDate).getTime()) /
        (1000 * 60 * 60 * 24) +
      1;
    const totalPrice = Number(item.pricePerDay) * days;
    const securityDeposit = Number(item.securityDeposit);

    // Set 10-minute expiry window
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 10);

    const booking = BookingController.bookingRepo.create({
      renter,
      item,
      startDate,
      endDate,
      insurance: !!insurance,
      totalPrice,
      securityDeposit,
      status: BookingStatus.HOLD,
      expiresAt,
    });

    await BookingController.bookingRepo.save(booking);

    res.status(201).json({
      success: true,
      data: booking,
      message:
        "Booking placed on hold for 10 minutes. Complete payment to confirm.",
    });
  });

  // Renter confirms booking after payment (HOLD → CONFIRMED)
  static confirmBooking = asyncHandler(async (req: Request, res: Response) => {
    const bookingId = req.params.id;
    const userId = (req as any).userId;

    const booking = await BookingController.bookingRepo.findOne({
      where: { id: bookingId },
      relations: ["renter", "item"],
    });
    if (!booking)
      return res
        .status(404)
        .json({ success: false, message: "Booking not found" });

    // Only renter can confirm
    if (booking.renter.id !== userId)
      return res.status(403).json({ success: false, message: "Forbidden" });

    if (booking.status !== BookingStatus.HOLD)
      return res.status(400).json({
        success: false,
        message: `Cannot confirm booking with status ${booking.status}`,
      });

    // Check if hold has expired
    if (new Date() > booking.expiresAt) {
      booking.status = BookingStatus.EXPIRED;
      await BookingController.bookingRepo.save(booking);
      return res.status(400).json({
        success: false,
        message: "10-minute hold window has expired",
      });
    }

    // Final overlap check before confirming
    const overlap = await BookingController.isDateOverlap(
      booking.item.id,
      booking.startDate,
      booking.endDate,
    );
    if (overlap)
      return res.status(400).json({
        success: false,
        message: "Item was booked by another user",
      });

    booking.status = BookingStatus.CONFIRMED;
    await BookingController.bookingRepo.save(booking);

    res.json({
      success: true,
      data: booking,
      message: "Booking confirmed successfully!",
    });
  });

  // Cancel booking (HOLD → CANCELLED)
  static cancelBooking = asyncHandler(async (req: Request, res: Response) => {
    const bookingId = req.params.id;
    const userId = (req as any).userId;

    const booking = await BookingController.bookingRepo.findOne({
      where: { id: bookingId },
      relations: ["renter"],
    });
    if (!booking)
      return res
        .status(404)
        .json({ success: false, message: "Booking not found" });

    // Only renter can cancel
    if (booking.renter.id !== userId)
      return res.status(403).json({ success: false, message: "Forbidden" });

    if (booking.status !== BookingStatus.HOLD)
      return res.status(400).json({
        success: false,
        message: `Can only cancel HOLD bookings. Current status: ${booking.status}`,
      });

    booking.status = BookingStatus.CANCELLED;
    await BookingController.bookingRepo.save(booking);

    res.json({
      success: true,
      data: booking,
      message: "Booking cancelled",
    });
  });

  // Get renter bookings (dashboard)
  static getMyBookings = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).userId;

    const bookings = await BookingController.bookingRepo.find({
      where: [{ renter: { id: userId } }, { item: { owner: { id: userId } } }],
      relations: ["item", "item.owner", "renter"],
      order: { createdAt: "DESC" },
    });

    res.json({ success: true, data: bookings });
  });

  // Get single booking details
  static getOneBooking = asyncHandler(async (req: Request, res: Response) => {
    const bookingId = req.params.id;
    const booking = await BookingController.bookingRepo.findOne({
      where: { id: bookingId },
      relations: ["item", "item.owner", "renter"],
    });

    if (!booking)
      return res
        .status(404)
        .json({ success: false, message: "Booking not found" });

    res.json({ success: true, data: booking });
  });
}
