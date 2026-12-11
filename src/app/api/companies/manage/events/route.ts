import { NextRequest, NextResponse } from "next/server";
import { getEventAdminClient } from "@/lib/event-service";
import { generateSlug, normalizeHttpUrl } from "@/lib/utils";
import {
  authenticateCompanyPortalRequest,
  isSameOriginRequest,
  normalizeEmailList,
  resolveAuthorizedCompany,
} from "@/lib/company-auth";

export const dynamic = "force-dynamic";

const ALLOWED_FORMATS = new Set([
  "Webinar",
  "Conference",
  "Workshop",
  "Networking",
  "Launch",
]);
const ALLOWED_STATUSES = new Set(["Upcoming", "Happening", "Featured", "Past"]);
const ALLOWED_PUBLISH = new Set(["published", "draft"]);

function ensureIsoTimestamp(val: unknown): string | null {
  if (typeof val !== "string" || !val.trim()) return null;
  const parsed = new Date(val.trim());
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString();
}

export async function GET(request: NextRequest) {
  const user = await authenticateCompanyPortalRequest(request);
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const supabase = getEventAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }

  const companyId =
    request.nextUrl.searchParams.get("companyId")?.trim() || null;
  const { company, forbidden } = await resolveAuthorizedCompany(
    supabase,
    user,
    companyId,
  );
  if (forbidden) {
    return NextResponse.json(
      { error: "You are not authorized to view events for this company." },
      { status: 403 },
    );
  }
  if (!company) {
    return NextResponse.json(
      { error: "Please claim a company first." },
      { status: 400 },
    );
  }

  let events: Record<string, unknown>[] = [];
  const { data: fullEvents, error: evErr } = await supabase
    .from("events")
    .select(
      "id, title, slug, lang, location, format, status, publish_status, start_date, end_date, external_link, seo_description, organizer_id, organizer_emails, views, created_at, updated_at",
    )
    .eq("organizer_id", company.id)
    .order("start_date", { ascending: false });

  if (!evErr && fullEvents) {
    events = fullEvents as Record<string, unknown>[];
  } else {
    const { data: basicEvents, error: basicErr } = await supabase
      .from("events")
      .select(
        "id, title, slug, lang, location, format, status, publish_status, start_date, end_date, external_link, seo_description, organizer_id, views, created_at, updated_at",
      )
      .eq("organizer_id", company.id)
      .order("start_date", { ascending: false });

    if (basicErr) {
      return NextResponse.json(
        { error: "Failed to load company events." },
        { status: 500 },
      );
    }
    events = (basicEvents ?? []) as Record<string, unknown>[];
  }

  const eventIds = events.map((e) => String(e.id));
  const regStatsByEvent: Record<
    string,
    { total: number; confirmed: number; checkedIn: number; pending: number }
  > = {};

  if (eventIds.length > 0) {
    const { data: regs } = await supabase
      .from("event_registrations")
      .select("id, event_id, status, checked_in_at")
      .in("event_id", eventIds)
      .neq("status", "cancelled");

    for (const r of regs ?? []) {
      const eid = String(r.event_id);
      if (!regStatsByEvent[eid]) {
        regStatsByEvent[eid] = { total: 0, confirmed: 0, checkedIn: 0, pending: 0 };
      }
      regStatsByEvent[eid].total += 1;
      if (r.status === "confirmed") {
        regStatsByEvent[eid].confirmed += 1;
        if (r.checked_in_at) regStatsByEvent[eid].checkedIn += 1;
      } else if (
        r.status === "pending_approval" ||
        r.status === "pending_payment"
      ) {
        regStatsByEvent[eid].pending += 1;
      }
    }
  }

  return NextResponse.json({
    events: events.map((ev) => ({
      ...ev,
      organizer_emails: normalizeEmailList(ev.organizer_emails),
      stats: regStatsByEvent[String(ev.id)] ?? {
        total: 0,
        confirmed: 0,
        checkedIn: 0,
        pending: 0,
      },
    })),
  });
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
      { error: "You are not authorized to create events for this company." },
      { status: 403 },
    );
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (title.length < 3 || title.length > 180) {
    return NextResponse.json(
      { error: "Event title must be between 3 and 180 characters." },
      { status: 400 },
    );
  }

  const location =
    typeof body.location === "string" ? body.location.trim().slice(0, 200) : "";
  const format =
    typeof body.format === "string" && ALLOWED_FORMATS.has(body.format)
      ? body.format
      : "Workshop";
  const status =
    typeof body.status === "string" && ALLOWED_STATUSES.has(body.status)
      ? body.status
      : "Upcoming";
  const publishStatus =
    typeof body.publish_status === "string" &&
    ALLOWED_PUBLISH.has(body.publish_status)
      ? body.publish_status
      : "published";

  const startDate = ensureIsoTimestamp(body.start_date);
  if (!startDate) {
    return NextResponse.json(
      { error: "A valid start date and time is required." },
      { status: 400 },
    );
  }
  const endDate = ensureIsoTimestamp(body.end_date);
  if (endDate && new Date(endDate).getTime() < new Date(startDate).getTime()) {
    return NextResponse.json(
      { error: "End date/time cannot be before start date/time." },
      { status: 400 },
    );
  }

  const seoDescription =
    typeof body.seo_description === "string"
      ? body.seo_description.trim().slice(0, 320)
      : "";
  const fullDescription =
    typeof body.full_description === "string"
      ? body.full_description.trim().slice(0, 50000)
      : "";

  const registrationMode =
    body.registration_mode === "external" ? "external" : "internal";
  let externalLink = "register";
  if (registrationMode === "external") {
    const ext = normalizeHttpUrl(
      typeof body.external_link === "string" ? body.external_link : "",
    );
    if (!ext) {
      return NextResponse.json(
        { error: "External registration URL must be a valid http or https link." },
        { status: 400 },
      );
    }
    externalLink = ext;
  }

  const baseSlug = generateSlug(title) || `event-${Date.now()}`;
  const { data: existingSlug } = await supabase
    .from("events")
    .select("id")
    .eq("slug", baseSlug)
    .maybeSingle();

  const finalSlug = existingSlug
    ? `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`
    : baseSlug;

  const insertEventPayload: Record<string, unknown> = {
    title,
    slug: finalSlug,
    lang: typeof body.lang === "string" && body.lang.trim() ? body.lang.trim() : "en",
    location: location || "TBA",
    format,
    status,
    publish_status: publishStatus,
    start_date: startDate,
    end_date: endDate,
    seo_description: seoDescription || null,
    full_description: fullDescription || `<p>${title}</p>`,
    external_link: externalLink,
    organizer_id: company.id,
    organizer_emails: normalizeEmailList(body.organizer_emails),
    faqs: Array.isArray(body.faqs) ? body.faqs.slice(0, 20) : [],
  };

  let { data: created, error: createErr } = await supabase
    .from("events")
    .insert(insertEventPayload)
    .select("*")
    .single();

  if (createErr?.code === "42703") {
    const fallbackPayload = { ...insertEventPayload };
    delete fallbackPayload.organizer_emails;
    const retry = await supabase
      .from("events")
      .insert(fallbackPayload)
      .select("*")
      .single();
    created = retry.data;
    createErr = retry.error;
  }

  if (createErr || !created) {
    console.error("Error creating event:", createErr);
    return NextResponse.json(
      { error: "Failed to create event." },
      { status: 500 },
    );
  }

  // Create default event_meta_details
  const isFree = typeof body.is_free === "boolean" ? body.is_free : true;
  const registrationOpen =
    typeof body.registration_open === "boolean" ? body.registration_open : true;
  const requiresApproval =
    typeof body.requires_approval === "boolean" ? body.requires_approval : false;
  const capacity =
    typeof body.capacity === "number" && body.capacity > 0
      ? Math.floor(body.capacity)
      : null;

  await supabase.from("event_meta_details").insert({
    event_id: created.id,
    is_free: isFree,
    registration_open: registrationOpen,
    requires_approval: requiresApproval,
    capacity,
  });

  // Optional initial ticket
  if (
    body.initialTicket &&
    typeof body.initialTicket === "object" &&
    typeof body.initialTicket.name === "string" &&
    body.initialTicket.name.trim()
  ) {
    const t = body.initialTicket as Record<string, unknown>;
    await supabase.from("event_tickets").insert({
      event_id: created.id,
      name: String(t.name).trim().slice(0, 100),
      description:
        typeof t.description === "string" ? t.description.trim().slice(0, 300) : null,
      price: Number(t.price) >= 0 ? Number(t.price) : 0,
      currency: typeof t.currency === "string" && t.currency.trim() ? t.currency.trim().toUpperCase().slice(0, 6) : "RWF",
      quantity: typeof t.quantity === "number" && t.quantity > 0 ? Math.floor(t.quantity) : null,
      is_active: true,
      is_sold_out: false,
    });
  }

  return NextResponse.json({
    success: true,
    event: created,
  });
}
