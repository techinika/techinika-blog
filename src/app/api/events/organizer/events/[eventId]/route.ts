import { NextRequest, NextResponse } from "next/server";
import { getEventAdminClient, UUID_REGEX } from "@/lib/event-service";
import {
  canManageEventAccess,
  getOrganizerSessionFromRequest,
  isSameOriginRequest,
  normalizeEmailList,
  resolveOrganizerScope,
} from "@/lib/organizer-auth";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ eventId: string }> },
) {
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

  const { eventId } = await params;
  if (!eventId || !UUID_REGEX.test(eventId)) {
    return NextResponse.json({ error: "Invalid event ID" }, { status: 400 });
  }

  const supabase = getEventAdminClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Database not configured" },
      { status: 500 },
    );
  }

  const { data: eventRow, error: evFetchErr } = await supabase
    .from("events")
    .select("id, title, organizer_id")
    .eq("id", eventId)
    .maybeSingle();

  if (evFetchErr || !eventRow) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  const scope = await resolveOrganizerScope(
    supabase,
    session.email,
    session.userId,
  );
  if (!canManageEventAccess(scope, eventRow)) {
    return NextResponse.json(
      { error: "Only the organizing company can update organizer emails for this event" },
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

  const organizerEmails = normalizeEmailList(body.organizerEmails);

  const { data: updated, error: updateErr } = await supabase
    .from("events")
    .update({ organizer_emails: organizerEmails })
    .eq("id", eventId)
    .select("id, organizer_emails")
    .maybeSingle();

  if (updateErr) {
    if (
      updateErr.code === "42703" ||
      updateErr.message?.includes("does not exist")
    ) {
      return NextResponse.json(
        {
          error:
            "Event organizer_emails column is not in the database yet. Please run company_organizer_settings_migration.sql in your Supabase SQL Editor.",
        },
        { status: 503 },
      );
    }
    return NextResponse.json(
      { error: "Failed to save event organizer emails" },
      { status: 500 },
    );
  }

  return NextResponse.json({
    success: true,
    eventId: updated?.id ?? eventId,
    organizerEmails: normalizeEmailList(updated?.organizer_emails),
  });
}
