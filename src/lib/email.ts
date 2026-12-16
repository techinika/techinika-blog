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

export interface SendEmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export async function sendEmail(opts: SendEmailOptions): Promise<SendEmailResult> {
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
    signal: AbortSignal.timeout(12000),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Email send failed (${res.status})`);
  }

  return {
    success: true,
    messageId: typeof data?.messageId === "string" ? data.messageId : undefined,
  };
}

export async function sendBatchEmail(opts: {
  toList: string[];
  subject: string;
  html: string;
  text?: string;
  from?: string;
  replyTo?: string;
}) {
  const uniqueEmails = Array.from(
    new Set(
      opts.toList
        .map((e) => (typeof e === "string" ? e.trim().toLowerCase() : ""))
        .filter((e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)),
    ),
  );

  if (uniqueEmails.length === 0) {
    return { success: true, sent: 0 };
  }

  const chunkSize = 50;
  let totalSent = 0;
  for (let i = 0; i < uniqueEmails.length; i += chunkSize) {
    const chunk = uniqueEmails.slice(i, i + chunkSize);
    const res = await fetch(`${COMMS_WORKER_URL}/api/send-batch`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": getEnv("WORKER_API_KEY") || "",
      },
      body: JSON.stringify({
        toList: chunk,
        subject: opts.subject,
        message: opts.html,
        html: opts.html,
        text: opts.text,
        from: opts.from,
        replyTo: opts.replyTo,
      }),
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data?.error || `Batch email send failed (${res.status})`);
    }
    totalSent += chunk.length;
  }

  return { success: true, sent: totalSent };
}

export async function sendTeamInviteEmail(opts: {
  to: string;
  companyName: string;
  invitedByEmail: string;
  role: "owner" | "editor";
  manageUrl: string;
}): Promise<SendEmailResult> {
  const safeCompany = escapeHtml(opts.companyName);
  const safeInviter = escapeHtml(opts.invitedByEmail);
  const safeRole = opts.role === "owner" ? "Owner" : "Team Editor";
  const safeUrl = isSafeHttpUrl(opts.manageUrl)
    ? escapeHtml(opts.manageUrl)
    : "https://techinika.com/companies/manage";

  const html = `
    <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b; line-height: 1.6;">
      <div style="background-color: #0f172a; color: #ffffff; padding: 24px 28px; border-radius: 12px 12px 0 0;">
        <p style="margin: 0 0 6px; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #93c5fd; font-weight: 700;">Techinika Company Portal</p>
        <h2 style="margin: 0; font-size: 22px; font-weight: 800;">You&apos;ve Been Added to ${safeCompany}</h2>
      </div>
      <div style="background-color: #ffffff; padding: 28px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px;">
        <p><strong>${safeInviter}</strong> granted you <strong>${safeRole}</strong> access to manage <strong>${safeCompany}</strong> on Techinika.</p>
        <p>Sign in with this email address via Techinika Auth to manage your company profile, events, ticket check-ins, and job opportunities.</p>
        <p style="margin: 22px 0;">
          <a href="${safeUrl}" style="background-color: #2563eb; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: 600; display: inline-block;">Open Company Management</a>
        </p>
      </div>
    </div>
  `;

  return await sendEmail({
    to: opts.to,
    subject: `Team access granted for ${opts.companyName} on Techinika`,
    html,
    text: `${opts.invitedByEmail} added you as ${safeRole} for ${opts.companyName} on Techinika. Open ${opts.manageUrl} to get started.`,
    from: getEnv("SMTP_FROM") || '"Techinika Companies" <no-reply@techinika.com>',
    replyTo: opts.invitedByEmail,
  });
}

export async function sendRegistrationCancelledEmail(opts: {
  to: string;
  fullName: string;
  eventTitle: string;
  registrationId: string;
  eventDate?: string | null;
  reason?: string | null;
}): Promise<SendEmailResult> {
  const safeName = escapeHtml(opts.fullName);
  const safeTitle = escapeHtml(opts.eventTitle);
  const safeId = escapeHtml(opts.registrationId);
  const safeDate = opts.eventDate ? escapeHtml(opts.eventDate) : null;
  const safeReason = opts.reason ? escapeHtml(opts.reason) : null;

  const html = `
    <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b; line-height: 1.6;">
      <div style="background-color: #0f172a; color: #ffffff; padding: 24px 28px; border-radius: 12px 12px 0 0;">
        <p style="margin: 0 0 6px; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #93c5fd; font-weight: 700;">Techinika Events</p>
        <h2 style="margin: 0; font-size: 22px; font-weight: 800;">Registration Cancelled</h2>
      </div>
      <div style="background-color: #ffffff; padding: 28px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px;">
        <p>Hi ${safeName},</p>
        <p>Your registration for <strong>${safeTitle}</strong>${safeDate ? ` (${safeDate})` : ""} has been cancelled by the event organizer.</p>
        ${safeReason ? `<p style="padding: 12px 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 13px;"><strong>Note:</strong> ${safeReason}</p>` : ""}
        <p style="font-size: 13px; color: #64748b;">Registration ID: <code>${safeId}</code></p>
      </div>
    </div>
  `;

  return await sendEmail({
    to: opts.to,
    subject: `Registration Cancelled: ${opts.eventTitle}`,
    html,
    text: `Hi ${opts.fullName}, your registration (${opts.registrationId}) for ${opts.eventTitle} was cancelled by the organizer.${opts.reason ? ` Note: ${opts.reason}` : ""}`,
    from: getEnv("SMTP_FROM") || '"Techinika Events" <no-reply@techinika.com>',
    replyTo: "support@techinika.com",
  });
}

export async function sendApplicationStatusEmail(opts: {
  to: string;
  candidateName: string;
  companyName: string;
  opportunityTitle: string;
  status: string;
  customMessage?: string | null;
  replyTo?: string | null;
}): Promise<SendEmailResult> {
  const safeName = escapeHtml(opts.candidateName);
  const safeCompany = escapeHtml(opts.companyName);
  const safeTitle = escapeHtml(opts.opportunityTitle);
  const statusLabels: Record<string, string> = {
    new: "Application Received",
    shortlisted: "Shortlisted",
    interview: "Invited to Interview",
    hired: "Offer / Selected",
    rejected: "Application Update",
  };
  const label = statusLabels[opts.status] || "Application Update";
  const safeCustom = opts.customMessage
    ? escapeHtml(opts.customMessage).replace(/\n/g, "<br />")
    : "";

  const html = `
    <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b; line-height: 1.6;">
      <div style="background-color: #0f172a; color: #ffffff; padding: 24px 28px; border-radius: 12px 12px 0 0;">
        <p style="margin: 0 0 6px; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #93c5fd; font-weight: 700;">${safeCompany} via Techinika</p>
        <h2 style="margin: 0; font-size: 22px; font-weight: 800;">${escapeHtml(label)}</h2>
      </div>
      <div style="background-color: #ffffff; padding: 28px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px;">
        <p>Hi ${safeName},</p>
        <p><strong>${safeCompany}</strong> updated your application status for <strong>${safeTitle}</strong> to <strong>${escapeHtml(opts.status.toUpperCase())}</strong>.</p>
        ${safeCustom ? `<div style="margin: 18px 0; padding: 14px 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 14px;">${safeCustom}</div>` : ""}
        <p style="font-size: 13px; color: #64748b;">You can reply directly to this email to reach the hiring team.</p>
      </div>
    </div>
  `;

  return await sendEmail({
    to: opts.to,
    subject: `${label}: ${opts.opportunityTitle} at ${opts.companyName}`,
    html,
    text: `Hi ${opts.candidateName}, ${opts.companyName} updated your application for ${opts.opportunityTitle} to ${opts.status}.${opts.customMessage ? `\n\nMessage: ${opts.customMessage}` : ""}`,
    from: getEnv("SMTP_FROM") || '"Techinika Opportunities" <no-reply@techinika.com>',
    replyTo: opts.replyTo || "support@techinika.com",
  });
}

export interface RegistrationEmailParams {
  to: string;
  fullName: string;
  eventTitle: string;
  registrationId: string;
  status: string;
  eventDate?: string | null;
  eventLocation?: string | null;
  ticketName?: string | null;
  amount?: number | null;
  currency?: string | null;
  checkoutUrl?: string | null;
  ticketUrl?: string | null;
  paymentLink?: string;
  invoiceId?: string;
}

const VALID_REGISTRATION_STATUSES = [
  "pending_approval",
  "pending_payment",
  "pending_verification",
  "confirmed",
];

function isSafeHttpUrl(url: string | null | undefined): url is string {
  return typeof url === "string" && /^https?:\/\//i.test(url);
}

export async function sendRegistrationEmail({
  to,
  fullName,
  eventTitle,
  registrationId,
  status,
  eventDate,
  eventLocation,
  ticketName,
  amount,
  currency,
  checkoutUrl,
  ticketUrl,
  paymentLink,
  invoiceId,
}: RegistrationEmailParams): Promise<SendEmailResult> {
  if (!VALID_REGISTRATION_STATUSES.includes(status)) {
    throw new Error(`Invalid registration status: "${status}"`);
  }

  const safeName = escapeHtml(fullName);
  const safeTitle = escapeHtml(eventTitle);
  const safeId = escapeHtml(registrationId);
  const safeDate = eventDate ? escapeHtml(eventDate) : null;
  const safeLocation = eventLocation ? escapeHtml(eventLocation) : null;
  const safeTicketName = ticketName ? escapeHtml(ticketName) : null;

  const formattedAmount =
    typeof amount === "number" && amount > 0
      ? `${amount.toLocaleString()} ${escapeHtml(currency || "RWF")}`
      : null;

  const baseAppUrl = (
    getEnv("NEXT_PUBLIC_BASE_URL") ||
    "https://techinika.com"
  ).replace(/\/+$/, "");

  const resolvedPayUrl = isSafeHttpUrl(checkoutUrl)
    ? checkoutUrl
    : invoiceId
      ? `${baseAppUrl}/events/pay/${encodeURIComponent(invoiceId)}`
      : isSafeHttpUrl(paymentLink)
        ? paymentLink
        : null;

  const safePayUrl = resolvedPayUrl ? escapeHtml(resolvedPayUrl) : null;
  const safeTicketUrl = isSafeHttpUrl(ticketUrl) ? escapeHtml(ticketUrl) : null;

  const summaryRows = `
    <table style="width: 100%; border-collapse: collapse; margin: 20px 0; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;">
      <tr>
        <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-size: 13px;">Registration ID</td>
        <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0; font-family: monospace; font-size: 13px; color: #0f172a;">${safeId}</td>
      </tr>
      ${
        safeDate
          ? `<tr>
        <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-size: 13px;">Date</td>
        <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0; font-size: 14px; color: #0f172a;">${safeDate}</td>
      </tr>`
          : ""
      }
      ${
        safeLocation
          ? `<tr>
        <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-size: 13px;">Location</td>
        <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0; font-size: 14px; color: #0f172a;">${safeLocation}</td>
      </tr>`
          : ""
      }
      ${
        safeTicketName
          ? `<tr>
        <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-size: 13px;">Ticket</td>
        <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0; font-size: 14px; color: #0f172a;">${safeTicketName}</td>
      </tr>`
          : ""
      }
      ${
        formattedAmount
          ? `<tr>
        <td style="padding: 10px 14px; color: #64748b; font-size: 13px;">Amount</td>
        <td style="padding: 10px 14px; font-weight: 700; font-size: 14px; color: #0f172a;">${formattedAmount}</td>
      </tr>`
          : ""
      }
    </table>
  `;

  let subject = "";
  let headline = "";
  let introHtml = "";
  let actionHtml = "";
  let text = "";

  if (status === "pending_approval") {
    subject = `Registration Under Review: ${eventTitle}`;
    headline = "Registration Under Review";
    introHtml = `
      <p>Hi ${safeName},</p>
      <p>Your registration for <strong>${safeTitle}</strong> has been received and is under organizer review.</p>
      <p>You will receive another email once a decision is made.</p>
    `;
    actionHtml = safeTicketUrl
      ? `<p style="margin: 22px 0;"><a href="${safeTicketUrl}" style="background-color: #0f172a; color: #ffffff; padding: 11px 22px; text-decoration: none; border-radius: 8px; font-weight: 600; display: inline-block;">View Registration Status</a></p>`
      : "";
    text = `Hi ${fullName}, your registration for ${eventTitle} is under review. Registration ID: ${registrationId}.${ticketUrl ? ` View status: ${ticketUrl}` : ""}`;
  } else if (status === "pending_payment") {
    subject = `Complete Your Ticket Payment: ${eventTitle}`;
    headline = "Complete Your Registration";
    introHtml = `
      <p>Hi ${safeName},</p>
      <p>Your spot for <strong>${safeTitle}</strong> is reserved pending payment.</p>
    `;
    actionHtml = safePayUrl
      ? `<p style="margin: 22px 0;">
          <a href="${safePayUrl}" style="background-color: #2563eb; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: 600; display: inline-block;">Pay Now${formattedAmount ? ` (${formattedAmount})` : ""}</a>
        </p>
        ${safeTicketUrl ? `<p style="font-size: 13px; color: #475569;">You can also check your registration status anytime at <a href="${safeTicketUrl}" style="color: #2563eb;">your ticket page</a>.</p>` : ""}`
      : `<p>Please reply to support@techinika.com with your Registration ID to complete payment.</p>`;
    text = `Hi ${fullName}, complete your ticket payment for ${eventTitle}${formattedAmount ? ` (${amount} ${currency || "RWF"})` : ""}.${resolvedPayUrl ? ` Pay here: ${resolvedPayUrl}` : ""} Registration ID: ${registrationId}.`;
  } else if (status === "pending_verification") {
    subject = `Payment Reference Received: ${eventTitle}`;
    headline = "Payment Under Verification";
    introHtml = `
      <p>Hi ${safeName},</p>
      <p>We received your payment reference for <strong>${safeTitle}</strong>. Our team will verify your transfer shortly and send your confirmed ticket pass.</p>
    `;
    actionHtml = safeTicketUrl
      ? `<p style="margin: 22px 0;"><a href="${safeTicketUrl}" style="background-color: #0f172a; color: #ffffff; padding: 11px 22px; text-decoration: none; border-radius: 8px; font-weight: 600; display: inline-block;">Check Verification Status</a></p>`
      : "";
    text = `Hi ${fullName}, we received your payment reference for ${eventTitle}. Registration ID: ${registrationId}.${ticketUrl ? ` Check status: ${ticketUrl}` : ""}`;
  } else {
    subject = `Ticket Confirmed: ${eventTitle}`;
    headline = "Registration Confirmed";
    introHtml = `
      <p>Hi ${safeName},</p>
      <p>Your registration for <strong>${safeTitle}</strong> is confirmed! Present your QR pass or Registration ID at check-in.</p>
    `;
    actionHtml = safeTicketUrl
      ? `<p style="margin: 22px 0;"><a href="${safeTicketUrl}" style="background-color: #2563eb; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: 600; display: inline-block;">Open Ticket &amp; QR Pass</a></p>`
      : "";
    text = `Hi ${fullName}, your registration for ${eventTitle} is confirmed! Registration ID: ${registrationId}.${ticketUrl ? ` Ticket & QR Pass: ${ticketUrl}` : ""}`;
  }

  const html = `
    <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b; line-height: 1.6;">
      <div style="background-color: #0f172a; color: #ffffff; padding: 24px 28px; border-radius: 12px 12px 0 0;">
        <p style="margin: 0 0 6px; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #93c5fd; font-weight: 700;">Techinika Events</p>
        <h2 style="margin: 0; font-size: 22px; font-weight: 800;">${headline}</h2>
      </div>
      <div style="background-color: #ffffff; padding: 28px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px;">
        ${introHtml}
        ${summaryRows}
        ${actionHtml}
        <hr style="margin: 24px 0; border: none; border-top: 1px solid #e2e8f0;" />
        <p style="color: #64748b; font-size: 12px; margin: 0 0 4px;">If you don&apos;t see future updates in your inbox, please check your spam folder.</p>
        <p style="color: #64748b; font-size: 12px; margin: 0;">Need help? Reply to this email or contact support@techinika.com.</p>
      </div>
    </div>
  `;

  return await sendEmail({
    to,
    subject,
    html,
    text,
    from: getEnv("SMTP_FROM") || '"Techinika Events" <no-reply@techinika.com>',
    replyTo: "support@techinika.com",
  });
}
