import { NextRequest, NextResponse } from "next/server";
import { sendRegistrationEmail } from "@/lib/email";
import {
  buildCheckoutUrl,
  buildTicketUrl,
  verifyEventAccessToken,
} from "@/lib/event-tokens";
import {
  extractAttendeeInfo,
  formatEventDateLabel,
  getEventAdminClient,
  UUID_REGEX,
} from "@/lib/event-service";

const RESEND_COOLDOWN_MS = 60_000;
const recentResends = new Map<string, number>();

function pruneExpiredResends(now: number) {
  if (recentResends.size < 200) return;
  for (const [key, timestamp] of recentResends.entries()) {
    if (now - timestamp >= RESEND_COOLDOWN_MS) {
      recentResends.delete(key);
    }
  }
}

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
    const registrationId =
      typeof body?.registrationId === "string"
        ? body.registrationId.trim()
        : "";
    const token = typeof body?.token === "string" ? body.token.trim() : "";
    const emailChallenge =
      typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!registrationId || !UUID_REGEX.test(registrationId)) {
      return NextResponse.json(
        { error: "Valid registration ID is required" },
        { status: 400 },
      );
    }

    const now = Date.now();
    pruneExpiredResends(now);
    const lastSentAt = recentResends.get(registrationId);
    if (lastSentAt && now - lastSentAt < RESEND_COOLDOWN_MS) {
      const waitSec = Math.ceil((RESEND_COOLDOWN_MS - (now - lastSentAt)) / 1000);
      return NextResponse.json(
        { error: `Please wait ${waitSec}s before requesting another email.` },
        { status: 429 },
      );
    }

    const { data: reg, error: regError } = await supabase
      .from("event_registrations")
      .select(
        `
        id,
        event_id,
        status,
        ticket_name,
        unit_price,
        currency,
        attendee_email,
        attendee_name,
        answers,
        attendee:event_attendees(email, full_name)
      `,
      )
      .eq("id", registrationId)
      .maybeSingle();

    if (regError || !reg) {
      return NextResponse.json(
        { error: "Registration not found" },
        { status: 404 },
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

    const hasValidToken = await verifyEventAccessToken(
      "registration",
      registrationId,
      token,
    );
    const hasMatchingEmail = Boolean(
      emailChallenge && email && emailChallenge === email,
    );

    if (!hasValidToken && !hasMatchingEmail) {
      return NextResponse.json(
        { error: "Authorization required to resend email" },
        { status: 403 },
      );
    }

    if (!email) {
      return NextResponse.json(
        { error: "No attendee email found for this registration" },
        { status: 400 },
      );
    }

    const [{ data: eventRow }, { data: invoiceRow }] = await Promise.all([
      supabase
        .from("events")
        .select("title, location, start_date, end_date")
        .eq("id", reg.event_id)
        .maybeSingle(),
      supabase
        .from("event_invoices")
        .select("id, amount, currency, status")
        .eq("registration_id", reg.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    const originHint = request.nextUrl.origin;
    const ticketUrlObj = await buildTicketUrl(reg.id, originHint);
    const checkoutUrlObj = invoiceRow?.id
      ? await buildCheckoutUrl(invoiceRow.id, originHint)
      : null;

    const emailStatus =
      invoiceRow?.status === "pending_verification" &&
      reg.status === "pending_payment"
        ? "pending_verification"
        : reg.status;

    if (
      ![
        "pending_approval",
        "pending_payment",
        "pending_verification",
        "confirmed",
      ].includes(emailStatus)
    ) {
      return NextResponse.json(
        { error: "Emails cannot be resent for cancelled registrations" },
        { status: 409 },
      );
    }

    await sendRegistrationEmail({
      to: email,
      fullName,
      eventTitle: eventRow?.title || "Techinika Event",
      registrationId: reg.id,
      status: emailStatus,
      eventDate: formatEventDateLabel(eventRow?.start_date, eventRow?.end_date),
      eventLocation: eventRow?.location || null,
      ticketName: reg.ticket_name || null,
      amount: Number(invoiceRow?.amount ?? reg.unit_price ?? 0),
      currency: invoiceRow?.currency ?? reg.currency ?? "RWF",
      checkoutUrl: checkoutUrlObj?.fullUrl ?? null,
      ticketUrl: ticketUrlObj.fullUrl,
      invoiceId: invoiceRow?.id ?? undefined,
    });

    recentResends.set(registrationId, Date.now());
    if (emailStatus === "confirmed") {
      await supabase
        .from("event_registrations")
        .update({ confirmation_email_sent_at: new Date().toISOString() })
        .eq("id", reg.id);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Resend registration email error:", error);
    return NextResponse.json(
      { error: "Failed to resend confirmation email. Please try again later." },
      { status: 502 },
    );
  }
}
