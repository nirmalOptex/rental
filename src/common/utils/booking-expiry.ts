import { AppDataSource } from "../../config/data-source";
import { Booking, BookingStatus } from "../../modules/booking/booking.entity";
import { sendEmail } from "../services/email.services";
import { LessThan } from "typeorm";
import { bookingExpiredMail } from "../services/booking-mails";
/**
 * Check and update expired HOLD bookings to EXPIRED status
 * Returns count of expired bookings updated
 */
export async function expireOldBookings(): Promise<number> {
const bookingRepo = AppDataSource.getRepository(Booking);

  const expiredBookings = await bookingRepo.find({
    where: {
      status: BookingStatus.HOLD,
      expiresAt: LessThan(new Date()),
    },
    relations: ["renter", "item"],
  });

  for (const booking of expiredBookings) {
    booking.status = BookingStatus.EXPIRED;
    await bookingRepo.save(booking);

    const mail = bookingExpiredMail(booking);
    await sendEmail(
      booking.renter.email,
      mail.subject,
      mail.html,
    );
  }

  return expiredBookings.length;
}
//   Middleware to auto-expire old HOLD bookings before processing requests
 
export async function autoExpireBookingsMiddleware(
  req: any,
  res: any,
  next: any,
) {
  try {
    const expiredCount = await expireOldBookings();
    if (expiredCount > 0) {
      console.log(`Auto-expired ${expiredCount} bookings`);
    }
    next();
  } catch (error) {
    console.error("Error auto-expiring bookings:", error);
    next(); // Continue even if expiry fails
  }
}
