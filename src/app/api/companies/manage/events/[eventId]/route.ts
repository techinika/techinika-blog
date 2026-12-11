import { NextRequest, NextResponse } from "next/server";
import { sendRegistrationEmail } from "@/lib/email";
import {
  confirmInvoiceAndRegistration,
  EMAIL_REGEX,
  extractAttendeeInfo,
  formatEventDateLabel,
  getEventAdminClient,
  UUID_REGEX,
} from "@/lib/event-service";
import { buildCheckoutUrl, buildTicketUrl } from "@/lib/event-tokens";
import { normalizeHttpUrl } from "@/lib/utils";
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
const ALLOWED_FIELD_TYPES = new Set([
  "text",
  "email",
  "number",
  "phone",
  "url",
  "date",
  "textarea",
  "select",
  "radio",
  "checkbox",
]);

function ensureIsoTimestamp(val: unknown): string | null {
  if (typeof val !== "string" || !val.trim()) return null;
  const parsed = new Date(val.trim());
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString();
}

async function loadScopedEvent(
  eventId: string,
  request: NextRequest,
  companyIdHint?: string | null,
) {
  const user = await authenticateCompanyPortalRequest(request);
  if (!user) {
    return { errorStatus: 401, error: "Authentication required" };
  }

  const supabase = getEventAdminClient();
  if (!supabase) {
    return { errorStatus: 500, error: "Database not configured" };
  }

  if (!UUID_REGEX.test(eventId)) {
    return { errorStatus: 400, error: "Invalid event ID" };
  }

  const { company, forbidden } = await resolveAuthorizedCompany(
    supabase,
    user,
    companyIdHint || null,
  );
  if (forbidden || !company) {
    return {
      errorStatus: 403,
      error: "You are not authorized to manage this company's events.",
    };
  }

  const { data: eventRow, error: evErr } = await supabase
    .from("events")
    .select("*")
    .eq("id", eventId)
    .maybeSingle();

  if (evErr || !eventRow) {
    return { errorStatus: 404, error: "Event not found" };
  }

  if (eventRow.organizer_id !== company.id) {
    return {
      errorStatus: 403,
      error: "Access denied: this event does not belong to your claimed company.",
    };
  }

  return { user, supabase, company, eventRow };
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ eventId: string }> },
) {
  const { eventId } = await params;
  const companyId = request.nextUrl.searchParams.get("companyId")?.trim() || null;
  const scoped = await loadScopedEvent(eventId, request, companyId);
  if ("error" in scoped) {
    return NextResponse.json({ error: scoped.error }, { status: scoped.errorStatus });
  }

  const { supabase, eventRow } = scoped;

  const [
    metaRes,
    ticketsRes,
    scheduleRes,
    speakersRes,
    formFieldsRes,
    companiesRes,
    registrationsRes,
    invoicesRes,
    partnerDirectoryRes,
  ] = await Promise.all([
    supabase
      .from("event_meta_details")
      .select("*")
      .eq("event_id", eventId)
      .maybeSingle(),
    supabase
      .from("event_tickets")
      .select("*")
      .eq("event_id", eventId)
      .order("price", { ascending: true }),
    supabase
      .from("event_schedule")
      .select("*")
      .eq("event_id", eventId)
      .order("session_start", { ascending: true }),
    supabase
      .from("event_speakers")
      .select("id, note, speaker_id, speaker:speakers(*)")
      .eq("event_id", eventId),
    supabase
      .from("event_form_fields")
      .select("*")
      .eq("event_id", eventId)
      .order("sort_order", { ascending: true }),
    supabase
      .from("event_companies")
      .select(
        "id, company_id, relationship, note, company:featured_startups(id, name, slug, website, logo_url, image:assets!image_ref(url))",
      )
      .eq("event_id", eventId),
    supabase
      .from("event_registrations")
      .select(
        "id, event_id, ticket_id, ticket_name, unit_price, currency, status, attendee_name, attendee_email, answers, checked_in_at, created_at, attendee:event_attendees(email, full_name, phone)",
      )
      .eq("event_id", eventId)
      .order("created_at", { ascending: false })
      .limit(500),
    supabase
      .from("event_invoices")
      .select(
        "id, registration_id, amount, currency, status, provider, payment_method, payment_reference, paid_at",
      )
      .eq("event_id", eventId),
    supabase
      .from("featured_startups")
      .select("id, name, slug")
      .order("name", { ascending: true })
      .limit(200),
  ]);

  const invoiceByRegId = new Map(
    (invoicesRes.data ?? []).map((inv) => [inv.registration_id, inv]),
  );

  const registrations = (registrationsRes.data ?? []).map((reg) => {
    const attendeeRec = Array.isArray(reg.attendee)
      ? reg.attendee[0]
      : reg.attendee;
    const { fullName, email } = extractAttendeeInfo({
      attendee_name: reg.attendee_name,
      attendee_email: reg.attendee_email,
      answers: reg.answers,
      attendee: attendeeRec,
    });
    const inv = invoiceByRegId.get(reg.id) ?? null;
    const rawAnswers =
      reg.answers && typeof reg.answers === "object" && !Array.isArray(reg.answers)
        ? (reg.answers as Record<string, string | boolean | string[]>)
        : null;
    return {
      id: reg.id,
      status: reg.status,
      ticketId: reg.ticket_id,
      ticketName: reg.ticket_name || "Standard Ticket",
      amount: Number(inv?.amount ?? reg.unit_price ?? 0),
      currency: inv?.currency ?? reg.currency ?? "RWF",
      attendeeName: fullName,
      attendeeEmail: email,
      attendeePhone:
        attendeeRec && typeof attendeeRec === "object" && "phone" in attendeeRec
          ? (attendeeRec.phone as string | null) ?? null
          : null,
      answers: rawAnswers,
      checkedInAt: reg.checked_in_at,
      createdAt: reg.created_at,
      invoice: inv,
    };
  });

  const confirmedCount = registrations.filter((r) => r.status === "confirmed").length;
  const checkedInCount = registrations.filter(
    (r) => r.status === "confirmed" && Boolean(r.checkedInAt),
  ).length;
  const pendingCount = registrations.filter(
    (r) => r.status === "pending_approval" || r.status === "pending_payment",
  ).length;

  return NextResponse.json({
    event: {
      ...eventRow,
      organizer_emails: normalizeEmailList(eventRow.organizer_emails),
      faqs: Array.isArray(eventRow.faqs) ? eventRow.faqs : [],
    },
    meta: metaRes.data ?? null,
    tickets: ticketsRes.data ?? [],
    schedule: scheduleRes.data ?? [],
    speakers: (speakersRes.data ?? []).map((row) => {
      const sp = Array.isArray(row.speaker) ? row.speaker[0] : row.speaker;
      return {
        linkId: row.id,
        speakerId: row.speaker_id,
        note: row.note || "",
        ...(sp && typeof sp === "object" ? sp : {}),
      };
    }),
    formFields: formFieldsRes.data ?? [],
    partners: (companiesRes.data ?? []).map((p) => {
      const comp = Array.isArray(p.company) ? p.company[0] : p.company;
      return {
        id: p.id,
        company_id: p.company_id,
        relationship: p.relationship || "partner",
        note: p.note || "",
        company: comp ?? null,
      };
    }),
    registrations,
    stats: {
      total: registrations.filter((r) => r.status !== "cancelled").length,
      confirmed: confirmedCount,
      checkedIn: checkedInCount,
      remaining: Math.max(0, confirmedCount - checkedInCount),
      pending: pendingCount,
    },
    availablePartners: partnerDirectoryRes.data ?? [],
  });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ eventId: string }> },
) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  const { eventId } = await params;
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const companyId =
    typeof body.companyId === "string" ? body.companyId.trim() : null;
  const scoped = await loadScopedEvent(eventId, request, companyId);
  if ("error" in scoped) {
    return NextResponse.json({ error: scoped.error }, { status: scoped.errorStatus });
  }

  const { supabase, eventRow } = scoped;
  const section = typeof body.section === "string" ? body.section : "overview";

  // 1. Overview + Meta details
  if (section === "overview") {
    const title =
      typeof body.title === "string" ? body.title.trim() : eventRow.title;
    if (!title || title.length < 3 || title.length > 180) {
      return NextResponse.json(
        { error: "Event title must be between 3 and 180 characters." },
        { status: 400 },
      );
    }

    const startDate =
      body.start_date !== undefined
        ? ensureIsoTimestamp(body.start_date)
        : eventRow.start_date;
    if (!startDate) {
      return NextResponse.json(
        { error: "A valid start date/time is required." },
        { status: 400 },
      );
    }

    const endDate =
      body.end_date === null || body.end_date === ""
        ? null
        : body.end_date !== undefined
          ? ensureIsoTimestamp(body.end_date)
          : eventRow.end_date;

    if (endDate && new Date(endDate).getTime() < new Date(startDate).getTime()) {
      return NextResponse.json(
        { error: "End date/time cannot be before start date/time." },
        { status: 400 },
      );
    }

    const format =
      typeof body.format === "string" && ALLOWED_FORMATS.has(body.format)
        ? body.format
        : eventRow.format;
    const status =
      typeof body.status === "string" && ALLOWED_STATUSES.has(body.status)
        ? body.status
        : eventRow.status;
    const publishStatus =
      typeof body.publish_status === "string" &&
      ALLOWED_PUBLISH.has(body.publish_status)
        ? body.publish_status
        : eventRow.publish_status;

    let externalLink = eventRow.external_link || "register";
    if (body.registration_mode === "internal") {
      externalLink = "register";
    } else if (body.registration_mode === "external") {
      const ext = normalizeHttpUrl(
        typeof body.external_link === "string" ? body.external_link : "",
      );
      if (!ext) {
        return NextResponse.json(
          { error: "External link must be a valid http or https URL." },
          { status: 400 },
        );
      }
      externalLink = ext;
    }

    const faqs = Array.isArray(body.faqs)
      ? body.faqs
          .filter(
            (f: unknown): f is { question: string; answer: string } =>
              Boolean(f) &&
              typeof f === "object" &&
              typeof (f as Record<string, unknown>).question === "string" &&
              typeof (f as Record<string, unknown>).answer === "string",
          )
          .map((f: { question: string; answer: string }) => ({
            question: f.question.trim().slice(0, 300),
            answer: f.answer.trim().slice(0, 2000),
          }))
          .filter((f: { question: string; answer: string }) => f.question && f.answer)
          .slice(0, 20)
      : eventRow.faqs;

    const updatePayload: Record<string, unknown> = {
      title,
      location:
        typeof body.location === "string"
          ? body.location.trim().slice(0, 200) || "TBA"
          : eventRow.location,
      format,
      status,
      publish_status: publishStatus,
      start_date: startDate,
      end_date: endDate,
      seo_description:
        typeof body.seo_description === "string"
          ? body.seo_description.trim().slice(0, 320) || null
          : eventRow.seo_description,
      full_description:
        typeof body.full_description === "string"
          ? body.full_description.trim().slice(0, 50000)
          : eventRow.full_description,
      external_link: externalLink,
      faqs,
      organizer_emails:
        body.organizer_emails !== undefined
          ? normalizeEmailList(body.organizer_emails)
          : eventRow.organizer_emails,
      updated_at: new Date().toISOString(),
    };

    let { error: upErr } = await supabase
      .from("events")
      .update(updatePayload)
      .eq("id", eventId);

    if (upErr?.code === "42703") {
      delete updatePayload.organizer_emails;
      delete updatePayload.updated_at;
      const retry = await supabase
        .from("events")
        .update(updatePayload)
        .eq("id", eventId);
      upErr = retry.error;
    }

    if (upErr) {
      return NextResponse.json(
        { error: "Failed to save event overview." },
        { status: 500 },
      );
    }

    if (body.meta && typeof body.meta === "object") {
      const m = body.meta as Record<string, unknown>;
      const metaValues = {
        event_id: eventId,
        is_free: typeof m.is_free === "boolean" ? m.is_free : true,
        registration_open:
          typeof m.registration_open === "boolean" ? m.registration_open : true,
        requires_approval:
          typeof m.requires_approval === "boolean" ? m.requires_approval : false,
        capacity:
          typeof m.capacity === "number" && m.capacity > 0
            ? Math.floor(m.capacity)
            : null,
      };

      const { data: existingMeta } = await supabase
        .from("event_meta_details")
        .select("id")
        .eq("event_id", eventId)
        .maybeSingle();

      if (existingMeta?.id) {
        await supabase
          .from("event_meta_details")
          .update(metaValues)
          .eq("id", existingMeta.id);
      } else {
        await supabase.from("event_meta_details").insert(metaValues);
      }
    }

    return NextResponse.json({ success: true });
  }

  // 2. Tickets CRUD
  if (section === "tickets") {
    const action = body.action === "delete" ? "delete" : "upsert";
    const ticketId =
      typeof body.ticketId === "string" && UUID_REGEX.test(body.ticketId)
        ? body.ticketId
        : null;

    if (action === "delete") {
      if (!ticketId) {
        return NextResponse.json({ error: "Ticket ID is required" }, { status: 400 });
      }
      const { count } = await supabase
        .from("event_registrations")
        .select("id", { count: "exact", head: true })
        .eq("event_id", eventId)
        .eq("ticket_id", ticketId);

      if ((count ?? 0) > 0) {
        await supabase
          .from("event_tickets")
          .update({ is_active: false })
          .eq("id", ticketId)
          .eq("event_id", eventId);
        return NextResponse.json({
          success: true,
          archived: true,
          message: "Ticket tier archived because registrations already reference it.",
        });
      }

      await supabase
        .from("event_tickets")
        .delete()
        .eq("id", ticketId)
        .eq("event_id", eventId);

      return NextResponse.json({ success: true });
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name || name.length > 100) {
      return NextResponse.json(
        { error: "Ticket name must be between 1 and 100 characters." },
        { status: 400 },
      );
    }

    const price = Number(body.price);
    if (Number.isNaN(price) || price < 0) {
      return NextResponse.json(
        { error: "Ticket price must be 0 or greater." },
        { status: 400 },
      );
    }

    const ticketPayload = {
      event_id: eventId,
      name,
      description:
        typeof body.description === "string"
          ? body.description.trim().slice(0, 400) || null
          : null,
      price,
      currency:
        typeof body.currency === "string" && body.currency.trim()
          ? body.currency.trim().toUpperCase().slice(0, 6)
          : "RWF",
      quantity:
        body.quantity !== undefined && body.quantity !== null && body.quantity !== ""
          ? Math.max(0, Math.floor(Number(body.quantity)))
          : null,
      sales_start: ensureIsoTimestamp(body.sales_start),
      sales_end: ensureIsoTimestamp(body.sales_end),
      is_active: typeof body.is_active === "boolean" ? body.is_active : true,
      is_sold_out: typeof body.is_sold_out === "boolean" ? body.is_sold_out : false,
    };

    if (ticketId) {
      const { error } = await supabase
        .from("event_tickets")
        .update(ticketPayload)
        .eq("id", ticketId)
        .eq("event_id", eventId);
      if (error) {
        return NextResponse.json(
          { error: "Failed to update ticket tier." },
          { status: 500 },
        );
      }
    } else {
      const { error } = await supabase
        .from("event_tickets")
        .insert(ticketPayload);
      if (error) {
        return NextResponse.json(
          { error: "Failed to create ticket tier." },
          { status: 500 },
        );
      }
    }

    return NextResponse.json({ success: true });
  }

  // 3. Schedule / Agenda CRUD
  if (section === "schedule") {
    const action = body.action === "delete" ? "delete" : "upsert";
    const scheduleId =
      typeof body.scheduleId === "string" && UUID_REGEX.test(body.scheduleId)
        ? body.scheduleId
        : null;

    if (action === "delete") {
      if (!scheduleId) {
        return NextResponse.json({ error: "Session ID is required" }, { status: 400 });
      }
      await supabase
        .from("event_schedule")
        .delete()
        .eq("id", scheduleId)
        .eq("event_id", eventId);
      return NextResponse.json({ success: true });
    }

    const sessionTitle =
      typeof body.session_title === "string" ? body.session_title.trim() : "";
    const sessionStart = ensureIsoTimestamp(body.session_start);
    const sessionEnd = ensureIsoTimestamp(body.session_end);
    if (!sessionTitle || !sessionStart || !sessionEnd) {
      return NextResponse.json(
        { error: "Session title, start time, and end time are required." },
        { status: 400 },
      );
    }

    const speakerIds = Array.isArray(body.speakers)
      ? body.speakers.filter(
          (s: unknown): s is string => typeof s === "string" && UUID_REGEX.test(s),
        )
      : [];

    const payload = {
      event_id: eventId,
      session_title: sessionTitle.slice(0, 180),
      session_description:
        typeof body.session_description === "string"
          ? body.session_description.trim().slice(0, 2000) || null
          : null,
      session_start: sessionStart,
      session_end: sessionEnd,
      location:
        typeof body.location === "string"
          ? body.location.trim().slice(0, 150) || null
          : null,
      speakers: speakerIds,
    };

    if (scheduleId) {
      const { error } = await supabase
        .from("event_schedule")
        .update(payload)
        .eq("id", scheduleId)
        .eq("event_id", eventId);
      if (error) {
        return NextResponse.json(
          { error: "Failed to update agenda session." },
          { status: 500 },
        );
      }
    } else {
      const { error } = await supabase.from("event_schedule").insert(payload);
      if (error) {
        return NextResponse.json(
          { error: "Failed to add agenda session." },
          { status: 500 },
        );
      }
    }

    return NextResponse.json({ success: true });
  }

  // 4. Speakers CRUD (speakers + event_speakers)
  if (section === "speakers") {
    const action = body.action === "delete" ? "delete" : "upsert";
    const speakerId =
      typeof body.speakerId === "string" && UUID_REGEX.test(body.speakerId)
        ? body.speakerId
        : null;

    if (action === "delete") {
      if (!speakerId) {
        return NextResponse.json({ error: "Speaker ID is required" }, { status: 400 });
      }
      await supabase
        .from("event_speakers")
        .delete()
        .eq("event_id", eventId)
        .eq("speaker_id", speakerId);
      return NextResponse.json({ success: true });
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name || name.length > 120) {
      return NextResponse.json(
        { error: "Speaker name is required (max 120 chars)." },
        { status: 400 },
      );
    }

    const rawPic =
      typeof body.profile_picture === "string" ? body.profile_picture.trim() : "";
    const profilePicture = rawPic ? normalizeHttpUrl(rawPic) : null;
    if (rawPic && !profilePicture) {
      return NextResponse.json(
        { error: "Profile picture must be a valid http or https URL." },
        { status: 400 },
      );
    }

    const speakerPayload = {
      name,
      title:
        typeof body.title === "string" ? body.title.trim().slice(0, 150) || null : null,
      bio:
        typeof body.bio === "string" ? body.bio.trim().slice(0, 2000) || null : null,
      org_name:
        typeof body.org_name === "string"
          ? body.org_name.trim().slice(0, 150) || null
          : null,
      profile_picture: profilePicture,
    };

    let targetSpeakerId = speakerId;
    if (targetSpeakerId) {
      // Only allow editing speakers linked to this company's event
      const { data: link } = await supabase
        .from("event_speakers")
        .select("id")
        .eq("event_id", eventId)
        .eq("speaker_id", targetSpeakerId)
        .maybeSingle();

      if (!link) {
        return NextResponse.json(
          { error: "Speaker is not linked to this event." },
          { status: 403 },
        );
      }

      await supabase
        .from("speakers")
        .update(speakerPayload)
        .eq("id", targetSpeakerId);

      await supabase
        .from("event_speakers")
        .update({
          note:
            typeof body.note === "string"
              ? body.note.trim().slice(0, 300) || null
              : null,
        })
        .eq("id", link.id);
    } else {
      const { data: createdSp, error: spErr } = await supabase
        .from("speakers")
        .insert(speakerPayload)
        .select("id")
        .single();

      if (spErr || !createdSp) {
        return NextResponse.json(
          { error: "Failed to create speaker record." },
          { status: 500 },
        );
      }
      targetSpeakerId = createdSp.id;

      await supabase.from("event_speakers").insert({
        event_id: eventId,
        speaker_id: targetSpeakerId,
        note:
          typeof body.note === "string"
            ? body.note.trim().slice(0, 300) || null
            : null,
      });
    }

    return NextResponse.json({ success: true });
  }

  // 5. Custom Registration Form Fields CRUD
  if (section === "form_fields") {
    const action = body.action === "delete" ? "delete" : "upsert";
    const fieldId =
      typeof body.fieldId === "string" && UUID_REGEX.test(body.fieldId)
        ? body.fieldId
        : null;

    if (action === "delete") {
      if (!fieldId) {
        return NextResponse.json({ error: "Field ID is required" }, { status: 400 });
      }
      await supabase
        .from("event_form_fields")
        .delete()
        .eq("id", fieldId)
        .eq("event_id", eventId);
      return NextResponse.json({ success: true });
    }

    const label = typeof body.label === "string" ? body.label.trim() : "";
    if (!label || label.length > 150) {
      return NextResponse.json(
        { error: "Field label is required (max 150 chars)." },
        { status: 400 },
      );
    }

    const fieldType =
      typeof body.field_type === "string" &&
      ALLOWED_FIELD_TYPES.has(body.field_type.toLowerCase())
        ? body.field_type.toLowerCase()
        : "text";

    const rawOptions = Array.isArray(body.options)
      ? body.options
      : typeof body.options === "string"
        ? body.options.split(",")
        : [];
    const options = rawOptions
      .filter((o: unknown): o is string => typeof o === "string")
      .map((o: string) => o.trim())
      .filter(Boolean)
      .slice(0, 30);

    const payload = {
      event_id: eventId,
      label,
      field_type: fieldType,
      placeholder:
        typeof body.placeholder === "string"
          ? body.placeholder.trim().slice(0, 150) || null
          : null,
      options,
      is_required: Boolean(body.is_required),
      is_active: typeof body.is_active === "boolean" ? body.is_active : true,
      sort_order: Number.isFinite(Number(body.sort_order))
        ? Math.floor(Number(body.sort_order))
        : 0,
    };

    if (fieldId) {
      const { error } = await supabase
        .from("event_form_fields")
        .update(payload)
        .eq("id", fieldId)
        .eq("event_id", eventId);
      if (error) {
        return NextResponse.json(
          { error: "Failed to update registration field." },
          { status: 500 },
        );
      }
    } else {
      const { error } = await supabase.from("event_form_fields").insert(payload);
      if (error) {
        return NextResponse.json(
          { error: "Failed to add registration field." },
          { status: 500 },
        );
      }
    }

    return NextResponse.json({ success: true });
  }

  // 6. Partners / Linked Companies CRUD (event_companies)
  if (section === "partners") {
    const action = body.action === "delete" ? "delete" : "upsert";
    const linkId =
      typeof body.linkId === "string" && UUID_REGEX.test(body.linkId)
        ? body.linkId
        : null;

    if (action === "delete") {
      if (!linkId) {
        return NextResponse.json({ error: "Partner link ID is required" }, { status: 400 });
      }
      await supabase
        .from("event_companies")
        .delete()
        .eq("id", linkId)
        .eq("event_id", eventId);
      return NextResponse.json({ success: true });
    }

    const partnerCompanyId =
      typeof body.partnerCompanyId === "string" ? body.partnerCompanyId.trim() : "";
    if (!UUID_REGEX.test(partnerCompanyId)) {
      return NextResponse.json(
        { error: "Valid partner company is required." },
        { status: 400 },
      );
    }

    const payload = {
      event_id: eventId,
      company_id: partnerCompanyId,
      relationship:
        typeof body.relationship === "string" && body.relationship.trim()
          ? body.relationship.trim().slice(0, 60)
          : "partner",
      note:
        typeof body.note === "string"
          ? body.note.trim().slice(0, 300) || null
          : null,
    };

    if (linkId) {
      await supabase
        .from("event_companies")
        .update(payload)
        .eq("id", linkId)
        .eq("event_id", eventId);
    } else {
      await supabase.from("event_companies").insert(payload);
    }

    return NextResponse.json({ success: true });
  }

  // 7. Attendee Registration Approval / Payment Confirmation / Cancellation
  if (section === "registration_status") {
    const registrationId =
      typeof body.registrationId === "string" && UUID_REGEX.test(body.registrationId)
        ? body.registrationId
        : null;
    if (!registrationId) {
      return NextResponse.json(
        { error: "Valid registration ID is required" },
        { status: 400 },
      );
    }

    const regAction = typeof body.action === "string" ? body.action : "";
    const { data: reg } = await supabase
      .from("event_registrations")
      .select(
        "id, event_id, status, ticket_name, unit_price, currency, attendee_name, attendee_email, answers, attendee:event_attendees(email, full_name)",
      )
      .eq("id", registrationId)
      .eq("event_id", eventId)
      .maybeSingle();

    if (!reg) {
      return NextResponse.json(
        { error: "Registration not found for this event." },
        { status: 404 },
      );
    }

    const { data: inv } = await supabase
      .from("event_invoices")
      .select("id, status, amount, currency")
      .eq("registration_id", reg.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (regAction === "confirm_payment" && inv?.id) {
      const res = await confirmInvoiceAndRegistration(supabase, {
        invoiceId: inv.id,
        provider: "manual_momo",
        paymentMethod: "momo_manual_verified",
        originHint: request.nextUrl.origin,
      });
      return NextResponse.json({ success: true, ...res });
    }

    if (regAction === "approve") {
      const isPaidUnpaid =
        Number(inv?.amount ?? reg.unit_price ?? 0) > 0 && inv?.status !== "paid";
      const nextStatus = isPaidUnpaid ? "pending_payment" : "confirmed";

      await supabase
        .from("event_registrations")
        .update({ status: nextStatus, updated_at: new Date().toISOString() })
        .eq("id", reg.id);

      const attendeeRec = Array.isArray(reg.attendee)
        ? reg.attendee[0]
        : reg.attendee;
      const { fullName, email } = extractAttendeeInfo({
        attendee_name: reg.attendee_name,
        attendee_email: reg.attendee_email,
        answers: reg.answers,
        attendee: attendeeRec,
      });

      if (email && EMAIL_REGEX.test(email)) {
        const originHint = request.nextUrl.origin;
        const ticketUrlObj = await buildTicketUrl(reg.id, originHint);
        const checkoutUrlObj =
          nextStatus === "pending_payment" && inv?.id
            ? await buildCheckoutUrl(inv.id, originHint)
            : null;

        try {
          await sendRegistrationEmail({
            to: email,
            fullName,
            eventTitle: eventRow.title || "Event",
            registrationId: reg.id,
            status: nextStatus,
            eventDate: formatEventDateLabel(
              eventRow.start_date,
              eventRow.end_date,
            ),
            eventLocation: eventRow.location || null,
            ticketName: reg.ticket_name || "Standard Ticket",
            amount: Number(inv?.amount ?? reg.unit_price ?? 0),
            currency: inv?.currency ?? reg.currency ?? "RWF",
            checkoutUrl: checkoutUrlObj?.fullUrl ?? null,
            ticketUrl: ticketUrlObj.fullUrl,
            invoiceId: inv?.id,
          });
        } catch (err) {
          console.warn("Approval email delivery failed:", err);
        }
      }

      return NextResponse.json({ success: true, status: nextStatus });
    }

    if (regAction === "cancel") {
      await supabase
        .from("event_registrations")
        .update({ status: "cancelled", updated_at: new Date().toISOString() })
        .eq("id", reg.id);
      return NextResponse.json({ success: true, status: "cancelled" });
    }

    return NextResponse.json({ error: "Unsupported registration action" }, { status: 400 });
  }

  return NextResponse.json({ error: "Unsupported section" }, { status: 400 });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ eventId: string }> },
) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  const { eventId } = await params;
  const companyId = request.nextUrl.searchParams.get("companyId")?.trim() || null;
  const scoped = await loadScopedEvent(eventId, request, companyId);
  if ("error" in scoped) {
    return NextResponse.json({ error: scoped.error }, { status: scoped.errorStatus });
  }

  const { supabase } = scoped;

  const { count: activeRegCount } = await supabase
    .from("event_registrations")
    .select("id", { count: "exact", head: true })
    .eq("event_id", eventId)
    .neq("status", "cancelled");

  if ((activeRegCount ?? 0) > 0) {
    return NextResponse.json(
      {
        error:
          "Cannot delete an event with active attendee registrations. Change Publish Status to Draft or Status to Past instead.",
      },
      { status: 409 },
    );
  }

  await Promise.allSettled([
    supabase.from("event_tickets").delete().eq("event_id", eventId),
    supabase.from("event_schedule").delete().eq("event_id", eventId),
    supabase.from("event_meta_details").delete().eq("event_id", eventId),
    supabase.from("event_speakers").delete().eq("event_id", eventId),
    supabase.from("event_form_fields").delete().eq("event_id", eventId),
    supabase.from("event_companies").delete().eq("event_id", eventId),
  ]);

  const { error: delErr } = await supabase
    .from("events")
    .delete()
    .eq("id", eventId);

  if (delErr) {
    return NextResponse.json(
      { error: "Failed to delete event." },
      { status: 500 },
    );
  }

  return NextResponse.json({ success: true });
}
