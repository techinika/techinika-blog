import { NextRequest, NextResponse } from "next/server";
import {
  extractAttendeeInfo,
  formatEventDateLabel,
  getEventAdminClient,
  UUID_REGEX,
} from "@/lib/event-service";
import {
  canAccessEvent,
  canManageEventAccess,
  getOrganizerSessionFromRequest,
  normalizeEmailList,
  resolveOrganizerScope,
} from "@/lib/organizer-auth";

export async function GET(request: NextRequest) {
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

  const selectedEventId = request.nextUrl.searchParams.get("eventId")?.trim() || "";
  if (selectedEventId && !UUID_REGEX.test(selectedEventId)) {
    return NextResponse.json({ error: "Invalid event ID" }, { status: 400 });
  }

  let rawEvents: Array<{
    id: string;
    title: string;
    slug: string;
    start_date: string | null;
    end_date: string | null;
    location: string | null;
    status: string | null;
    publish_status: string | null;
    organizer_id: string | null;
    organizer_emails?: unknown;
  }> = [];

  const { data: fullEvents, error: eventsErr } = await supabase
    .from("events")
    .select(
      "id, title, slug, start_date, end_date, location, status, publish_status, organizer_id, organizer_emails",
    )
    .eq("publish_status", "published")
    .order("start_date", { ascending: false })
    .limit(100);

  if (!eventsErr && fullEvents) {
    rawEvents = fullEvents;
  } else {
    const { data: basicEvents, error: basicErr } = await supabase
      .from("events")
      .select(
        "id, title, slug, start_date, end_date, location, status, publish_status, organizer_id",
      )
      .eq("publish_status", "published")
      .order("start_date", { ascending: false })
      .limit(100);

    if (basicErr) {
      return NextResponse.json(
        { error: "Failed to load events" },
        { status: 500 },
      );
    }
    rawEvents = basicEvents ?? [];
  }

  const authorizedEvents = rawEvents.filter((ev) => canAccessEvent(scope, ev));
  const authorizedEventIds = authorizedEvents.map((ev) => ev.id);

  if (selectedEventId && !authorizedEventIds.includes(selectedEventId)) {
    return NextResponse.json(
      { error: "You do not have access to this event" },
      { status: 403 },
    );
  }

  const companyById = new Map(scope.companies.map((c) => [c.id, c]));

  const targetEventIds = selectedEventId ? [selectedEventId] : authorizedEventIds;

  let rows: Array<{
    id: string;
    event_id: string;
    status: string;
    ticket_name: string | null;
    attendee_name: string | null;
    attendee_email: string | null;
    answers: string | Record<string, unknown> | null;
    checked_in_at: string | null;
    created_at: string;
    attendee:
      | { email?: string | null; full_name?: string | null }
      | Array<{ email?: string | null; full_name?: string | null }>
      | null;
  }> = [];

  if (targetEventIds.length > 0) {
    const { data: registrations } = await supabase
      .from("event_registrations")
      .select(
        `
        id,
        event_id,
        status,
        ticket_name,
        attendee_name,
        attendee_email,
        answers,
        checked_in_at,
        created_at,
        attendee:event_attendees(email, full_name)
      `,
      )
      .in("event_id", targetEventIds)
      .neq("status", "cancelled")
      .order("checked_in_at", { ascending: false, nullsFirst: false })
      .limit(500);

    rows = (registrations ?? []) as typeof rows;
  }

  let confirmedCount = 0;
  let checkedInCount = 0;
  let pendingCount = 0;

  for (const row of rows) {
    if (row.status === "confirmed") {
      confirmedCount += 1;
      if (row.checked_in_at) {
        checkedInCount += 1;
      }
    } else if (
      row.status === "pending_payment" ||
      row.status === "pending_approval"
    ) {
      pendingCount += 1;
    }
  }

  const eventMap = new Map(authorizedEvents.map((ev) => [ev.id, ev]));

  const recentCheckIns = rows
    .filter((row) => Boolean(row.checked_in_at))
    .slice(0, 15)
    .map((row) => {
      const attendeeRec = Array.isArray(row.attendee)
        ? row.attendee[0]
        : row.attendee;
      const { fullName, email } = extractAttendeeInfo({
        attendee_name: row.attendee_name,
        attendee_email: row.attendee_email,
        answers: row.answers,
        attendee: attendeeRec,
      });
      const ev = eventMap.get(row.event_id);
      return {
        registrationId: row.id,
        eventId: row.event_id,
        eventTitle: ev?.title || "Event",
        attendeeName: fullName,
        attendeeEmail: email,
        ticketName: row.ticket_name || "Standard Ticket",
        checkedInAt: row.checked_in_at,
      };
    });

  return NextResponse.json({
    events: authorizedEvents.map((ev) => {
      const org = ev.organizer_id ? companyById.get(ev.organizer_id) : undefined;
      const companyEmails = org
        ? Array.from(
            new Set(
              [org.email, ...org.organizer_emails].filter(
                (v): v is string => Boolean(v),
              ),
            ),
          )
        : [];
      return {
        id: ev.id,
        title: ev.title,
        slug: ev.slug,
        location: ev.location,
        status: ev.status,
        dateLabel: formatEventDateLabel(ev.start_date, ev.end_date),
        organizerId: ev.organizer_id,
        organizerName: org?.name || null,
        organizerEmails: normalizeEmailList(ev.organizer_emails),
        companyOrganizerEmails: companyEmails,
        canManageAccess: canManageEventAccess(scope, ev),
      };
    }),
    stats: {
      total: rows.length,
      confirmed: confirmedCount,
      checkedIn: checkedInCount,
      remaining: Math.max(0, confirmedCount - checkedInCount),
      pending: pendingCount,
    },
    recentCheckIns,
  });
}
