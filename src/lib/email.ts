import { getEnv } from "@/lib/env";

const COMMS_WORKER_URL = (
  getEnv("NEXT_PUBLIC_COMMS_WORKER_URL") || "https://comms.api.techinika.com"
).replace(/\/+$/, "");

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export interface EmailAttachment {
  filename: string;
  content: string;
  contentType?: string;
}

export interface SendEmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  from?: string;
  replyTo?: string;
  attachments?: EmailAttachment[];
}

export async function sendEmail(opts: SendEmailOptions) {
  const toEmail = Array.isArray(opts.to) ? opts.to[0] : opts.to;

  const res = await fetch(`${COMMS_WORKER_URL}/api/send-email`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": getEnv("WORKER_API_KEY") || "",
    },
    body: JSON.stringify({
      toEmail,
      subject: opts.subject,
      message: opts.html,
      html: opts.html,
      text: opts.text,
      from: opts.from,
      replyTo: opts.replyTo,
      attachments: opts.attachments,
    }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `Email send failed (${res.status})`);
  }

  return res.json();
}

export async function sendBatchEmail(opts: {
  toList: string[];
  subject: string;
  html: string;
  text?: string;
  from?: string;
  replyTo?: string;
}) {
  const res = await fetch(`${COMMS_WORKER_URL}/api/send-batch`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": getEnv("WORKER_API_KEY") || "",
    },
    body: JSON.stringify({
      toList: opts.toList,
      subject: opts.subject,
      html: opts.html,
      text: opts.text,
      from: opts.from,
      replyTo: opts.replyTo,
    }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `Batch email send failed (${res.status})`);
  }

  return res.json();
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
    const paymentBaseUrl = getEnv("NEXT_PUBLIC_PAYMENT_URL")?.replace(/\/+$/, "");
    const rawPayUrl =
      invoiceId && paymentBaseUrl
        ? `${paymentBaseUrl}/${encodeURIComponent(invoiceId)}`
        : paymentLink;
    const isSafePayUrl =
      typeof rawPayUrl === "string" && /^https?:\/\//i.test(rawPayUrl);
    const safePayUrl = isSafePayUrl ? escapeHtml(rawPayUrl) : null;
    html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Complete Your Registration</h2>
        <p>Hi ${safeName},</p>
        <p>Your registration for <strong>${safeTitle}</strong> is saved.</p>
        ${
          safePayUrl
            ? `<p>Please complete your payment using the link below:</p>
        <p style="margin: 20px 0;">
          <a href="${safePayUrl}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Pay Now</a>
        </p>`
            : `<p>Please reply to support@techinika.com with your Registration ID to complete payment.</p>`
        }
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
    await sendEmail({
      to,
      subject,
      html,
      from: getEnv("SMTP_FROM") || "no-reply@techinika.com",
    });
  } catch (error) {
    console.error("Failed to send email:", error);
    throw error;
  }
}
