import { NextRequest, NextResponse } from "next/server";
import { getEnv } from "@/lib/env";
import { escapeHtml, sendEmail, sendRegistrationEmail } from "@/lib/email";
import { buildTicketUrl, verifyEventAccessToken } from "@/lib/event-tokens";
import {
  extractAttendeeInfo,
  formatEventDateLabel,
  getEventAdminClient,
  UUID_REGEX,
} from "@/lib/event-service";

const ALLOWED_MANUAL_METHODS = new Set(["momo_manual", "bank_transfer"]);

export async function POST(request: NextRequest) {
  try {
    const supabase = getEventAdminClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Database not configured" },
        { status: 500 },
      );
    }

    const body = await request.json().catch(() => null);
    const invoiceId =
      typeof body?.invoiceId === "string" ? body.invoiceId.trim() : "";
    const token = typeof body?.token === "string" ? body.token.trim() : "";
    const emailChallenge =
      typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const rawMethod =
      typeof body?.paymentMethod === "string"
        ? body.paymentMethod.trim()
        : "momo_manual";
    const paymentMethod = ALLOWED_MANUAL_METHODS.has(rawMethod)
      ? rawMethod
      : "momo_manual";
    const paymentReference =
      typeof body?.paymentReference === "string"
        ? body.paymentReference.trim().slice(0, 120)
        : "";
    const payerPhone =
      typeof body?.payerPhone === "string"
        ? body.payerPhone.trim().slice(0, 40)
        : "";

    if (!invoiceId || !UUID_REGEX.test(invoiceId)) {
      return NextResponse.json(
        { error: "Valid invoice ID is required" },
        { status: 400 },
      );
    }

    if (!paymentReference || paymentReference.length < 4) {
      return NextResponse.json(
        { error: "Please enter a valid payment or transaction reference" },
        { status: 400 },
      );
    }

    const { data: invoice, error: invError } = await supabase
      .from("event_invoices")
      .select("id, registration_id, event_id, amount, currency, status")
      .eq("id", invoiceId)
      .maybeSingle();

    if (invError || !invoice) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }

    if (invoice.status === "paid") {
      return NextResponse.json(
        { error: "This invoice is already paid" },
        { status: 409 },
      );
    }

    const { data: reg } = await supabase
      .from("event_registrations")
      .select(
        "id, event_id, status, ticket_name, attendee_email, attendee_name, answers, attendee:event_attendees(email, full_name)",
      )
      .eq("id", invoice.registration_id)
      .maybeSingle();

    if (!reg) {
      return NextResponse.json(
        { error: "Registration not found" },
        { status: 404 },
      );
    }

    if (reg.status === "pending_approval" || reg.status === "cancelled") {
      return NextResponse.json(
        { error: "This registration cannot accept payment right now" },
        { status: 409 },
      );
    }

    const attendeeRec = Array.isArray(reg.attendee)
      ? reg.attendee[0]
      : reg.attendee;
    const { fullName, email } = extractAttendeeInfo({
      attendee_name: reg.attendee_name,
      attendee_email: reg.attendee_email,
      answers: reg.answers,
      attendee: attendeeRec,
    });

    const hasValidToken = await verifyEventAccessToken("invoice", invoiceId, token);
    const hasMatchingEmail = Boolean(
      emailChallenge && email && emailChallenge === email,
    );

    if (!hasValidToken && !hasMatchingEmail) {
      return NextResponse.json(
        { error: "Authorization required" },
        { status: 403 },
      );
    }

    const nowIso = new Date().toISOString();
    const { error: updateErr } = await supabase
      .from("event_invoices")
      .update({
        status: "pending_verification",
        payment_method: paymentMethod,
        payment_reference: paymentReference,
        payer_phone: payerPhone || null,
        updated_at: nowIso,
      })
      .eq("id", invoice.id);

    if (updateErr) {
      console.error("Failed to store manual payment reference:", updateErr);
      return NextResponse.json(
        { error: "Failed to save payment reference" },
        { status: 500 },
      );
    }

    const targetEventId = invoice.event_id || reg.event_id;
    let eventRow: {
      title?: string | null;
      location?: string | null;
      start_date?: string | null;
      end_date?: string | null;
      organizer_id?: string | null;
      organizer_emails?: string[] | null;
    } | null = null;

    const { data: evWithEmails, error: evErr } = await supabase
      .from("events")
      .select("title, location, start_date, end_date, organizer_id, organizer_emails")
      .eq("id", targetEventId)
      .maybeSingle();

    if (!evErr && evWithEmails) {
      eventRow = evWithEmails;
    } else {
      const { data: evBasic } = await supabase
        .from("events")
        .select("title, location, start_date, end_date, organizer_id")
        .eq("id", targetEventId)
        .maybeSingle();
      eventRow = evBasic ?? null;
    }

    const ticketUrlObj = await buildTicketUrl(reg.id, request.nextUrl.origin);

    if (email) {
      try {
        await sendRegistrationEmail({
          to: email,
          fullName,
          eventTitle: eventRow?.title || "Techinika Event",
          registrationId: reg.id,
          status: "pending_verification",
          eventDate: formatEventDateLabel(eventRow?.start_date, eventRow?.end_date),
          eventLocation: eventRow?.location || null,
          ticketName: reg.ticket_name || null,
          amount: Number(invoice.amount) || 0,
          currency: invoice.currency || "RWF",
          ticketUrl: ticketUrlObj.fullUrl,
          invoiceId: invoice.id,
        });
      } catch (err) {
        console.error("Failed to send attendee verification notice:", err);
      }
    }

    const organizerRecipientSet = new Set<string>();
    if (Array.isArray(eventRow?.organizer_emails)) {
      for (const addr of eventRow.organizer_emails) {
        if (typeof addr === "string" && addr.includes("@")) {
          organizerRecipientSet.add(addr.trim().toLowerCase());
        }
      }
    }

    if (eventRow?.organizer_id) {
      const { data: orgWithEmails, error: orgErr } = await supabase
        .from("featured_startups")
        .select("email, organizer_emails")
        .eq("id", eventRow.organizer_id)
        .maybeSingle();

      if (!orgErr && orgWithEmails) {
        if (orgWithEmails.email && orgWithEmails.email.includes("@")) {
          organizerRecipientSet.add(orgWithEmails.email.trim().toLowerCase());
        }
        if (Array.isArray(orgWithEmails.organizer_emails)) {
          for (const addr of orgWithEmails.organizer_emails) {
            if (typeof addr === "string" && addr.includes("@")) {
              organizerRecipientSet.add(addr.trim().toLowerCase());
            }
          }
        }
      } else {
        const { data: orgBasic } = await supabase
          .from("featured_startups")
          .select("email")
          .eq("id", eventRow.organizer_id)
          .maybeSingle();
        if (orgBasic?.email && orgBasic.email.includes("@")) {
          organizerRecipientSet.add(orgBasic.email.trim().toLowerCase());
        }
      }
    }

    const fallbackEmail = getEnv("EMAIL_TO");
    const recipients =
      organizerRecipientSet.size > 0
        ? Array.from(organizerRecipientSet)
        : fallbackEmail
          ? [fallbackEmail.trim()]
          : [];

    for (const notifyEmail of recipients) {
      try {
        await sendEmail({
          to: notifyEmail,
          subject: `[Payment Verification] ${eventRow?.title || "Event"} — ${fullName}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px;">
              <h3>New Manual Payment Reference Submitted</h3>
              <p><strong>Event:</strong> ${escapeHtml(eventRow?.title || "Event")}</p>
              <p><strong>Attendee:</strong> ${escapeHtml(fullName)} (${escapeHtml(email)})</p>
              <p><strong>Ticket:</strong> ${escapeHtml(reg.ticket_name || "Ticket")}</p>
              <p><strong>Amount:</strong> ${Number(invoice.amount).toLocaleString()} ${escapeHtml(invoice.currency || "RWF")}</p>
              <p><strong>Method:</strong> ${escapeHtml(paymentMethod)}</p>
              <p><strong>Reference:</strong> ${escapeHtml(paymentReference)}</p>
              ${payerPhone ? `<p><strong>Payer Phone:</strong> ${escapeHtml(payerPhone)}</p>` : ""}
              <p><strong>Invoice ID:</strong> ${escapeHtml(invoice.id)}</p>
              <p>Verify this payment in the organizer dashboard to confirm the ticket.</p>
            </div>
          `,
          from: getEnv("SMTP_FROM") || '"Techinika Events" <no-reply@techinika.com>',
        });
      } catch (err) {
        console.error("Failed to notify organizer of manual payment:", err);
      }
    }

    return NextResponse.json({
      success: true,
      status: "pending_verification",
      paymentReference,
    });
  } catch (error) {
    console.error("Submit reference error:", error);
    return NextResponse.json(
      { error: "Failed to submit payment reference" },
      { status: 500 },
    );
  }
}
