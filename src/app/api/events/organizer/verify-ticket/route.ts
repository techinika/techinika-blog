import { NextRequest, NextResponse } from "next/server";
import { verifyEventAccessToken } from "@/lib/event-tokens";
import {
  extractAttendeeInfo,
  formatEventDateLabel,
  getEventAdminClient,
  UUID_REGEX,
} from "@/lib/event-service";
import {
  canAccessEvent,
  getOrganizerSessionFromRequest,
  isSameOriginRequest,
  resolveOrganizerScope,
} from "@/lib/organizer-auth";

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
  if (!trimmed) {
    return { registrationId: null, token: null };
  }

  // Case 1: Direct UUID string
  if (UUID_REGEX.test(trimmed)) {
    return { registrationId: trimmed, token: null };
  }

  // Case 2: JSON payload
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
      if (UUID_REGEX.test(id)) {
        return { registrationId: id, token };
      }
    } catch {
      // Fall through to URL parser
    }
  }

  // Case 3: Full URL or relative pass path (/events/registration/<uuid>?token=...)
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
    // Fall through to generic UUID extraction
  }

  // Case 4: Any string containing a registration UUID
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

  const session = await getOrganizerSessionFromRequest(request);
  if (!session) {
    return NextResponse.json(
      { error: "Organizer authentication required" },
      { status: 401 },
    );
  }

  const supabase = getEventAdminClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Database not configured" },
      { status: 500 },
    );
  }

  const scope = await resolveOrganizerScope(
    supabase,
    session.email,
    session.userId,
  );
  if (
    !scope.isPlatformStaff &&
    scope.companyIds.length === 0 &&
    scope.directEventIds.length === 0
  ) {
    return NextResponse.json(
      { error: "Organizer permissions not found for this account" },
      { status: 403 },
    );
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Invalid request payload" },
      { status: 400 },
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
      message: "Ticket not found. No matching registration exists in the database.",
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

  if (
    !canAccessEvent(scope, {
      id: reg.event_id,
      organizer_id: eventRow?.organizer_id ?? null,
    })
  ) {
    return NextResponse.json(
      {
        error:
          "You do not have organizer permission to scan or check in tickets for this event.",
      },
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
    event: eventRow
      ? {
          id: eventRow.id,
          title: eventRow.title,
          slug: eventRow.slug,
          location: eventRow.location,
          format: eventRow.format,
          dateLabel: formatEventDateLabel(eventRow.start_date, eventRow.end_date),
        }
      : null,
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

  // 1. Reject tampered QR tokens explicitly
  if (tokenProvided && !tokenVerified) {
    return NextResponse.json({
      valid: false,
      verdict: "invalid_token" satisfies TicketVerdict,
      message: "Invalid or tampered QR security token.",
      tokenVerified: false,
      ticket: buildTicketPayload(),
    });
  }

  // 2. Check event filter match
  if (selectedEventId && reg.event_id !== selectedEventId) {
    return NextResponse.json({
      valid: false,
      verdict: "wrong_event" satisfies TicketVerdict,
      message: `This ticket is registered for "${eventRow?.title || "another event"}", not the selected event.`,
      tokenVerified,
      ticket: buildTicketPayload(),
    });
  }

  // 3. Check registration status in the database
  if (reg.status === "cancelled") {
    return NextResponse.json({
      valid: false,
      verdict: "cancelled" satisfies TicketVerdict,
      message: "This registration was cancelled and is no longer valid.",
      tokenVerified,
      ticket: buildTicketPayload(),
    });
  }

  if (reg.status === "pending_payment") {
    return NextResponse.json({
      valid: false,
      verdict: "unpaid" satisfies TicketVerdict,
      message: "Ticket payment is still pending. Attendee has not completed checkout.",
      tokenVerified,
      ticket: buildTicketPayload(),
    });
  }

  if (reg.status === "pending_approval") {
    return NextResponse.json({
      valid: false,
      verdict: "pending_approval" satisfies TicketVerdict,
      message: "Registration is still awaiting organizer approval.",
      tokenVerified,
      ticket: buildTicketPayload(),
    });
  }

  if (reg.status !== "confirmed") {
    return NextResponse.json({
      valid: false,
      verdict: "unpaid" satisfies TicketVerdict,
      message: `Ticket is not confirmed (current status: ${reg.status}).`,
      tokenVerified,
      ticket: buildTicketPayload(),
    });
  }

  // 4. Undo check-in action if requested by organizer
  if (action === "undo_check_in") {
    const { error: undoErr } = await supabase
      .from("event_registrations")
      .update({ checked_in_at: null, updated_at: new Date().toISOString() })
      .eq("id", reg.id);

    if (undoErr) {
      return NextResponse.json(
        { error: "Failed to reset check-in status" },
        { status: 500 },
      );
    }

    return NextResponse.json({
      valid: true,
      verdict: "valid" satisfies TicketVerdict,
      message: "Check-in reversed. Ticket is confirmed and ready for entry.",
      tokenVerified,
      ticket: buildTicketPayload(null),
    });
  }

  // 5. Reject duplicate entry if already checked in
  if (reg.checked_in_at) {
    return NextResponse.json({
      valid: false,
      verdict: "already_checked_in" satisfies TicketVerdict,
      message: "Duplicate scan: this ticket has already been checked in.",
      tokenVerified,
      ticket: buildTicketPayload(),
    });
  }

  // 6. Verify-only mode (do not mark checked_in_at yet)
  if (action === "verify") {
    return NextResponse.json({
      valid: true,
      verdict: "valid" satisfies TicketVerdict,
      message: "Valid confirmed ticket. Ready for check-in.",
      tokenVerified,
      ticket: buildTicketPayload(),
    });
  }

  // 7. Atomic check-in (guards against simultaneous dual-gate scans)
  const nowIso = new Date().toISOString();
  const { data: updated, error: checkInErr } = await supabase
    .from("event_registrations")
    .update({ checked_in_at: nowIso, updated_at: nowIso })
    .eq("id", reg.id)
    .eq("status", "confirmed")
    .is("checked_in_at", null)
    .select("id, checked_in_at")
    .maybeSingle();

  if (checkInErr) {
    return NextResponse.json(
      { error: "Database error while checking in ticket" },
      { status: 500 },
    );
  }

  if (!updated) {
    const { data: freshRow } = await supabase
      .from("event_registrations")
      .select("checked_in_at")
      .eq("id", reg.id)
      .maybeSingle();

    return NextResponse.json({
      valid: false,
      verdict: "already_checked_in" satisfies TicketVerdict,
      message: "Duplicate scan: this ticket was just checked in.",
      tokenVerified,
      ticket: buildTicketPayload(freshRow?.checked_in_at ?? nowIso),
    });
  }

  return NextResponse.json({
    valid: true,
    verdict: "checked_in" satisfies TicketVerdict,
    message: "Valid ticket! Attendee checked in successfully.",
    tokenVerified,
    ticket: buildTicketPayload(updated.checked_in_at),
  });
}
