import { Booking } from "../../modules/booking/booking.entity";

export function bookingConfirmedMail(booking: Booking) {
  return {
    subject: "✅ Booking Confirmed",
    html: `
      <h2>Booking Confirmed</h2>
      <p>Your booking has been confirmed.</p>
      <p><strong>Item:</strong> ${booking.item.title}</p>
      <p><strong>From:</strong> ${booking.startDate}</p>
      <p><strong>To:</strong> ${booking.endDate}</p>
    `,
  };
}

export function bookingCancelledMail(booking: Booking) {
  return {
    subject: "❌ Booking Cancelled",
    html: `
      <h2>Booking Cancelled</h2>
      <p>Your booking has been cancelled.</p>
      <p><strong>Item:</strong> ${booking.item.title}</p>
    `,
  };
}

export function bookingExpiredMail(booking: Booking) {
  return {
    subject: "⏱️ Booking Expired",
    html: `
      <h2>Booking Expired</h2>
      <p>Your booking hold expired because payment was not completed.</p>
      <p><strong>Item:</strong> ${booking.item.title}</p>
    `,
  };
}
