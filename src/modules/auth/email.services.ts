import { mailer } from "../../config/mailer"

export const sendVerificationEmail = async (
  email: string,
  token: string
) => {
  const link = `${process.env.FRONTEND_URL}/verify-email?token=${token}`

  await mailer.sendMail({
    to: email,
    subject: "Verify your email – RentalRover",
    html: `
      <h2>Welcome to RentalRover 👋</h2>
      <p>Please verify your email by clicking the link below:</p>
      <a href="${link}">Verify Email</a>
      <p>This link expires in 24 hours.</p>
    `,
  })
}
