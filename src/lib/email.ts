import nodemailer from "nodemailer";

export const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: process.env.SMTP_PORT === "465",
  auth: {
    user: process.env.SMTP_USER || process.env.EMAIL_USERNAME,
    pass: process.env.SMTP_PASS || process.env.EMAIL_PASSWORD,
  },
});

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export interface RegistrationEmailParams {
  to: string;
  fullName: string;
  eventTitle: string;
  registrationId: string;
  status: string;
  paymentLink?: string;
  invoiceId?: string;
}

const VALID_REGISTRATION_STATUSES = ["pending_approval", "pending_payment", "confirmed"];

export async function sendRegistrationEmail({
  to,
  fullName,
  eventTitle,
  registrationId,
  status,
  paymentLink,
  invoiceId,
}: RegistrationEmailParams) {
  if (!VALID_REGISTRATION_STATUSES.includes(status)) {
    throw new Error(`Invalid registration status: "${status}"`);
  }

  const safeName = escapeHtml(fullName);
  const safeTitle = escapeHtml(eventTitle);
  const safeId = escapeHtml(registrationId);

  let subject = "";
  let html = "";

  if (status === "pending_approval") {
    subject = `Registration Under Review: ${eventTitle}`;
    html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Registration Under Review</h2>
        <p>Hi ${safeName},</p>
        <p>Your registration for <strong>${safeTitle}</strong> is under review.</p>
        <p>You will receive an email once a decision is made.</p>
        <p><strong>Registration ID:</strong> ${safeId}</p>
        <hr style="margin: 20px 0;" />
        <p style="color: #666; font-size: 12px;">If you don't see this email in your inbox, please check your spam folder.</p>
        <p style="color: #666; font-size: 12px;">For support, contact support@techinika.com</p>
      </div>
    `;
  } else if (status === "pending_payment") {
    subject = `Complete Your Payment: ${eventTitle}`;
    const payUrl = invoiceId
      ? `${process.env.NEXT_PUBLIC_PAYMENT_URL}/${invoiceId}`
      : paymentLink;
    html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Complete Your Registration</h2>
        <p>Hi ${safeName},</p>
        <p>Your registration for <strong>${safeTitle}</strong> is saved.</p>
        <p>Please complete your payment using the link below:</p>
        <p style="margin: 20px 0;">
          <a href="${payUrl}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Pay Now</a>
        </p>
        <p><strong>Registration ID:</strong> ${safeId}</p>
        <hr style="margin: 20px 0;" />
        <p style="color: #666; font-size: 12px;">If you don't see this email in your inbox, please check your spam folder.</p>
        <p style="color: #666; font-size: 12px;">For support, contact support@techinika.com</p>
      </div>
    `;
  } else if (status === "confirmed") {
    subject = `Registration Confirmed: ${eventTitle}`;
    html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Registration Confirmed!</h2>
        <p>Hi ${safeName},</p>
        <p>Your registration for <strong>${safeTitle}</strong> is confirmed!</p>
        <p>Check-in information will be provided closer to the event date.</p>
        <p><strong>Registration ID:</strong> ${safeId}</p>
        <hr style="margin: 20px 0;" />
        <p style="color: #666; font-size: 12px;">If you don't see this email in your inbox, please check your spam folder.</p>
        <p style="color: #666; font-size: 12px;">For support, contact support@techinika.com</p>
      </div>
    `;
  }

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || "noreply@techinika.com",
      to,
      subject,
      html,
    });
  } catch (error) {
    console.error("Failed to send email:", error);
    throw error;
  }
}
