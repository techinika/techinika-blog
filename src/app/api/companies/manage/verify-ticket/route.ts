import { NextRequest, NextResponse } from "next/server";
import { verifyEventAccessToken } from "@/lib/event-tokens";
import {
  extractAttendeeInfo,
  formatEventDateLabel,
  getEventAdminClient,
  UUID_REGEX,
} from "@/lib/event-service";
import {
  authenticateCompanyPortalRequest,
  isSameOriginRequest,
  resolveAuthorizedCompany,
} from "@/lib/company-auth";

type TicketVerdict =
  | "checked_in"
  | "valid"
  | "already_checked_in"
  | "unpaid"
  | "pending_approval"
  | "cancelled"
  | "wrong_event"
  | "invalid_token"
  | "not_found";

function parseTicketQrPayload(rawInput: string): {
  registrationId: string | null;
  token: string | null;
} {
  const trimmed = rawInput.trim();
  if (!trimmed) return { registrationId: null, token: null };
  if (UUID_REGEX.test(trimmed)) return { registrationId: trimmed, token: null };

  if (trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed) as {
        registrationId?: unknown;
        id?: unknown;
        token?: unknown;
      };
      const id =
        typeof parsed.registrationId === "string"
          ? parsed.registrationId.trim()
          : typeof parsed.id === "string"
            ? parsed.id.trim()
            : "";
      const token =
        typeof parsed.token === "string" ? parsed.token.trim() : null;
      if (UUID_REGEX.test(id)) return { registrationId: id, token };
    } catch {
      // Fall through
    }
  }

  try {
    const parsedUrl = trimmed.startsWith("/")
      ? new URL(trimmed, "https://techinika.com")
      : new URL(trimmed);

    const match = parsedUrl.pathname.match(
      /\/events\/registration\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i,
    );
    if (match?.[1]) {
      const token = parsedUrl.searchParams.get("token")?.trim() || null;
      return { registrationId: match[1], token };
    }
  } catch {
    // Fall through
  }

  const uuidMatch = trimmed.match(
    /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i,
  );
  if (uuidMatch?.[0]) {
    const tokenMatch = trimmed.match(/[?&]token=([A-Za-z0-9_-]+)/);
    return {
      registrationId: uuidMatch[0],
      token: tokenMatch?.[1] ?? null,
    };
  }

  return { registrationId: null, token: null };
}

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  const user = await authenticateCompanyPortalRequest(request);
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const supabase = getEventAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const companyId =
    typeof body.companyId === "string" ? body.companyId.trim() : null;
  const { company, forbidden } = await resolveAuthorizedCompany(
    supabase,
    user,
    companyId,
  );
  if (forbidden || !company) {
    return NextResponse.json(
      { error: "No claimed company found for this account." },
      { status: 403 },
    );
  }

  const qrValue = typeof body.qrValue === "string" ? body.qrValue.trim() : "";
  const selectedEventId =
    typeof body.eventId === "string" ? body.eventId.trim() : "";
  const action =
    body.action === "verify" ||
    body.action === "check_in" ||
    body.action === "undo_check_in"
      ? body.action
      : body.autoCheckIn === false
        ? "verify"
        : "check_in";

  if (selectedEventId && !UUID_REGEX.test(selectedEventId)) {
    return NextResponse.json({ error: "Invalid event filter" }, { status: 400 });
  }

  const { registrationId, token } = parseTicketQrPayload(qrValue);
  if (!registrationId) {
    return NextResponse.json(
      { error: "Unrecognized QR code or registration ID" },
      { status: 400 },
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
    return NextResponse.json({
      valid: false,
      verdict: "not_found" satisfies TicketVerdict,
      message: "Ticket not found. No matching registration exists.",
      tokenVerified: false,
      ticket: null,
    });
  }

  const [{ data: eventRow }, { data: invoiceRow }] = await Promise.all([
    supabase
      .from("events")
      .select("id, title, slug, location, format, start_date, end_date, organizer_id")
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

  if (!eventRow || eventRow.organizer_id !== company.id) {
    return NextResponse.json(
      { error: "This ticket belongs to an event outside your claimed company." },
      { status: 403 },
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

  const tokenProvided = Boolean(token);
  const tokenVerified = tokenProvided
    ? await verifyEventAccessToken("registration", reg.id, token)
    : false;

  const buildTicketPayload = (checkedInAtOverride?: string | null) => ({
    registrationId: reg.id,
    status: reg.status,
    ticketName: reg.ticket_name || "Free Entry",
    amount: Number(invoiceRow?.amount ?? reg.unit_price ?? 0),
    currency: invoiceRow?.currency ?? reg.currency ?? "RWF",
    attendeeName: fullName,
    attendeeEmail: email,
    createdAt: reg.created_at,
    checkedInAt:
      checkedInAtOverride !== undefined
        ? checkedInAtOverride
        : reg.checked_in_at ?? null,
    event: {
      id: eventRow.id,
      title: eventRow.title,
      slug: eventRow.slug,
      location: eventRow.location,
      format: eventRow.format,
      dateLabel: formatEventDateLabel(eventRow.start_date, eventRow.end_date),
    },
    invoice: invoiceRow
      ? {
          id: invoiceRow.id,
          status: invoiceRow.status,
          paymentMethod: invoiceRow.payment_method,
          paymentReference: invoiceRow.payment_reference,
          paidAt: invoiceRow.paid_at,
        }
      : null,
  });

  if (tokenProvided && !tokenVerified) {
    return NextResponse.json({
      valid: false,
      verdict: "invalid_token" satisfies TicketVerdict,
      message: "Invalid or tampered QR security token.",
      tokenVerified: false,
      ticket: buildTicketPayload(),
    });
  }

  if (selectedEventId && reg.event_id !== selectedEventId) {
    return NextResponse.json({
      valid: false,
      verdict: "wrong_event" satisfies TicketVerdict,
      message: `This ticket is for "${eventRow.title}", not the selected event.`,
      tokenVerified,
      ticket: buildTicketPayload(),
    });
  }

  if (reg.status === "cancelled") {
    return NextResponse.json({
      valid: false,
      verdict: "cancelled" satisfies TicketVerdict,
      message: "This registration was cancelled.",
      tokenVerified,
      ticket: buildTicketPayload(),
    });
  }

  if (reg.status === "pending_payment") {
    return NextResponse.json({
      valid: false,
      verdict: "unpaid" satisfies TicketVerdict,
      message: "Ticket payment is still pending.",
      tokenVerified,
      ticket: buildTicketPayload(),
    });
  }

  if (reg.status === "pending_approval") {
    return NextResponse.json({
      valid: false,
      verdict: "pending_approval" satisfies TicketVerdict,
      message: "Registration is awaiting organizer approval.",
      tokenVerified,
      ticket: buildTicketPayload(),
    });
  }

  if (reg.status !== "confirmed") {
    return NextResponse.json({
      valid: false,
      verdict: "unpaid" satisfies TicketVerdict,
      message: `Ticket is not confirmed (${reg.status}).`,
      tokenVerified,
      ticket: buildTicketPayload(),
    });
  }

  if (action === "undo_check_in") {
    await supabase
      .from("event_registrations")
      .update({ checked_in_at: null, updated_at: new Date().toISOString() })
      .eq("id", reg.id);

    return NextResponse.json({
      valid: true,
      verdict: "valid" satisfies TicketVerdict,
      message: "Check-in reversed.",
      tokenVerified,
      ticket: buildTicketPayload(null),
    });
  }

  if (reg.checked_in_at) {
    return NextResponse.json({
      valid: false,
      verdict: "already_checked_in" satisfies TicketVerdict,
      message: "Duplicate scan: already checked in.",
      tokenVerified,
      ticket: buildTicketPayload(),
    });
  }

  if (action === "verify") {
    return NextResponse.json({
      valid: true,
      verdict: "valid" satisfies TicketVerdict,
      message: "Valid confirmed ticket. Ready for check-in.",
      tokenVerified,
      ticket: buildTicketPayload(),
    });
  }

  const nowIso = new Date().toISOString();
  const { data: updated } = await supabase
    .from("event_registrations")
    .update({ checked_in_at: nowIso, updated_at: nowIso })
    .eq("id", reg.id)
    .eq("status", "confirmed")
    .is("checked_in_at", null)
    .select("id, checked_in_at")
    .maybeSingle();

  if (!updated) {
    return NextResponse.json({
      valid: false,
      verdict: "already_checked_in" satisfies TicketVerdict,
      message: "Duplicate scan: already checked in.",
      tokenVerified,
      ticket: buildTicketPayload(),
    });
  }

  return NextResponse.json({
    valid: true,
    verdict: "checked_in" satisfies TicketVerdict,
    message: "Valid ticket! Attendee checked in.",
    tokenVerified,
    ticket: buildTicketPayload(updated.checked_in_at),
  });
}
