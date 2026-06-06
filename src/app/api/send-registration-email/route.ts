import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const VALID_STATUSES = ["pending_approval", "pending_payment", "confirmed"];

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function POST(request: NextRequest) {
  try {
    const { to, fullName, eventTitle, registrationId, status, isFree, invoiceId } =
      await request.json();

    if (!to || !fullName || !eventTitle || !registrationId || !status) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: "Invalid status" },
        { status: 400 },
      );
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
        : "";
      html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Complete Your Registration</h2>
          <p>Hi ${safeName},</p>
          <p>Your registration for <strong>${safeTitle}</strong> is saved.</p>
          <p>Please complete your payment using the link below:</p>
          <p style="margin: 20px 0;">
            <a href="${payUrl}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Complete Payment</a>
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

    await transporter.sendMail({
      from: process.env.SMTP_FROM || "noreply@techinika.com",
      to,
      subject,
      html,
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Failed to send email:", error);
    return NextResponse.json(
      { error: error.message || "Failed to send email" },
      { status: 500 },
    );
  }
}
