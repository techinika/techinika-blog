import { NextRequest, NextResponse } from "next/server";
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

async function handleFetchRegistration(
  request: NextRequest,
  registrationId: string,
  token: string,
  emailChallenge: string,
) {
  if (!registrationId || !UUID_REGEX.test(registrationId)) {
    return NextResponse.json(
      { error: "Valid registration ID is required" },
      { status: 400 },
    );
  }

  const supabase = getEventAdminClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Database not configured" },
      { status: 500 },
    );
  }

  const { data: reg, error: regError } = await supabase
    .from("event_registrations")
    .select(
      `
      id,
      event_id,
      ticket_id,
      ticket_name,
      unit_price,
      currency,
      status,
      attendee_email,
      attendee_name,
      answers,
      created_at,
      checked_in_at,
      attendee:event_attendees(email, full_name, phone)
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
      {
        error: "Verification required to view this registration",
        requiresVerification: true,
      },
      { status: 403 },
    );
  }

  const [{ data: eventRow }, { data: invoiceRow }] = await Promise.all([
    supabase
      .from("events")
      .select("id, title, slug, location, format, start_date, end_date, status")
      .eq("id", reg.event_id)
      .maybeSingle(),
    supabase
      .from("event_invoices")
      .select("id, amount, currency, status, payment_method, payment_reference, paid_at")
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

  return NextResponse.json({
    registration: {
      id: reg.id,
      status: reg.status,
      ticketName: reg.ticket_name || "Free Entry",
      amount: Number(invoiceRow?.amount ?? reg.unit_price ?? 0),
      currency: invoiceRow?.currency ?? reg.currency ?? "RWF",
      attendeeName: fullName,
      attendeeEmail: email,
      createdAt: reg.created_at,
      checkedInAt: reg.checked_in_at ?? null,
      token: ticketUrlObj.token,
    },
    event: eventRow
      ? {
          id: eventRow.id,
          title: eventRow.title,
          slug: eventRow.slug,
          location: eventRow.location,
          format: eventRow.format,
          dateLabel: formatEventDateLabel(eventRow.start_date, eventRow.end_date),
          startDate: eventRow.start_date,
          endDate: eventRow.end_date,
        }
      : null,
    invoice: invoiceRow
      ? {
          id: invoiceRow.id,
          amount: Number(invoiceRow.amount) || 0,
          currency: invoiceRow.currency || "RWF",
          status: invoiceRow.status || "pending",
          paymentMethod: invoiceRow.payment_method || null,
          paymentReference: invoiceRow.payment_reference || null,
          paidAt: invoiceRow.paid_at || null,
          checkoutUrl: checkoutUrlObj?.path ?? null,
          token: checkoutUrlObj?.token ?? null,
        }
      : null,
  });
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const token = request.nextUrl.searchParams.get("token") || "";
  return handleFetchRegistration(request, id, token, "");
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const token = typeof body?.token === "string" ? body.token.trim() : "";
  const email =
    typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  return handleFetchRegistration(request, id, token, email);
}
