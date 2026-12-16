import { NextRequest, NextResponse } from "next/server";
import { EMAIL_REGEX, getEventAdminClient, UUID_REGEX } from "@/lib/event-service";
import { generateSlug, normalizeHttpUrl } from "@/lib/utils";
import {
  authenticateCompanyPortalRequest,
  isSameOriginRequest,
  logCompanyAuditEvent,
  resolveAuthorizedCompany,
  sanitizeRichHtmlServer,
} from "@/lib/company-auth";

export const dynamic = "force-dynamic";

const ALLOWED_OPP_TYPES = new Set([
  "Job",
  "Tender",
  "Grant",
  "Internship",
  "Other",
]);
const ALLOWED_STATUSES = new Set(["published", "draft", "closed"]);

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

  const companyId = request.nextUrl.searchParams.get("companyId")?.trim() || null;
  const { company, forbidden } = await resolveAuthorizedCompany(
    supabase,
    user,
    companyId,
  );
  if (forbidden || !company) {
    return NextResponse.json(
      { error: "You are not authorized to view opportunities for this company." },
      { status: 403 },
    );
  }

  // Include opportunities linked by company_id OR legacy records with matching organization name & null company_id
  const [byIdRes, byOrgRes] = await Promise.all([
    supabase
      .from("opportunities")
      .select("*")
      .eq("company_id", company.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("opportunities")
      .select("*")
      .is("company_id", null)
      .ilike("organization", company.name)
      .order("created_at", { ascending: false }),
  ]);

  if (byIdRes.error) {
    return NextResponse.json(
      { error: "Failed to load company opportunities." },
      { status: 500 },
    );
  }

  const deduped = new Map<string, Record<string, unknown>>();
  for (const row of [...(byIdRes.data ?? []), ...(byOrgRes.data ?? [])]) {
    deduped.set(String(row.id), row as Record<string, unknown>);
  }
  const opps = Array.from(deduped.values()).sort(
    (a, b) =>
      new Date(String(b.created_at || 0)).getTime() -
      new Date(String(a.created_at || 0)).getTime(),
  );

  const oppIds = opps.map((o) => String(o.id));
  const counts: Record<string, number> = {};
  if (oppIds.length > 0) {
    const { data: apps } = await supabase
      .from("applications")
      .select("id, opportunity_id")
      .in("opportunity_id", oppIds);

    for (const a of apps ?? []) {
      const oid = String(a.opportunity_id);
      counts[oid] = (counts[oid] || 0) + 1;
    }
  }

  return NextResponse.json({
    opportunities: opps.map((o) => ({
      ...o,
      applicationsCount: counts[String(o.id)] ?? 0,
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
      { error: "You are not authorized to post opportunities for this company." },
      { status: 403 },
    );
  }

  // Duplicate existing opportunity
  const duplicateFromId =
    typeof body.duplicateFromId === "string" ? body.duplicateFromId.trim() : "";
  if (duplicateFromId) {
    if (!UUID_REGEX.test(duplicateFromId)) {
      return NextResponse.json(
        { error: "Invalid source opportunity ID." },
        { status: 400 },
      );
    }

    const { data: sourceOpp } = await supabase
      .from("opportunities")
      .select("*")
      .eq("id", duplicateFromId)
      .maybeSingle();

    const belongsToCompany =
      sourceOpp &&
      (sourceOpp.company_id === company.id ||
        (sourceOpp.company_id === null &&
          typeof sourceOpp.organization === "string" &&
          sourceOpp.organization.trim().toLowerCase() ===
            company.name.toLowerCase()));

    if (!belongsToCompany || !sourceOpp) {
      return NextResponse.json(
        { error: "Source opportunity not found for your company." },
        { status: 404 },
      );
    }

    const copyTitle = `${String(sourceOpp.title).slice(0, 165)} (Copy)`;
    const baseSlug = generateSlug(copyTitle) || `opportunity-${Date.now()}`;
    const finalSlug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;

    const { data: cloned, error: cloneErr } = await supabase
      .from("opportunities")
      .insert({
        title: copyTitle,
        slug: finalSlug,
        type: sourceOpp.type,
        company_id: company.id,
        organization: company.name,
        location: sourceOpp.location,
        salary: sourceOpp.salary,
        application_link: sourceOpp.application_link || "apply",
        application_method: sourceOpp.application_method || "dashboard",
        contact_email: sourceOpp.contact_email || company.email || user.email,
        tags: sourceOpp.tags || [],
        description: sourceOpp.description || "",
        full_description: sourceOpp.full_description || `<p>${copyTitle}</p>`,
        requirements: sourceOpp.requirements,
        benefits: sourceOpp.benefits,
        seo_description: sourceOpp.seo_description,
        hints: sourceOpp.hints || { bestCandidate: "", winningTips: [] },
        status: "draft",
        featured: false,
        expires_at: null,
      })
      .select("*")
      .single();

    if (cloneErr || !cloned) {
      return NextResponse.json(
        { error: "Failed to duplicate opportunity." },
        { status: 500 },
      );
    }

    await logCompanyAuditEvent(supabase, {
      companyId: company.id,
      actorUserId: user.id,
      actorEmail: user.email,
      action: "opportunity_duplicated",
      targetType: "opportunities",
      targetId: cloned.id,
      details: { sourceOpportunityId: duplicateFromId },
    });

    return NextResponse.json({ success: true, opportunity: cloned });
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (title.length < 3 || title.length > 180) {
    return NextResponse.json(
      { error: "Opportunity title must be between 3 and 180 characters." },
      { status: 400 },
    );
  }

  const type =
    typeof body.type === "string" && ALLOWED_OPP_TYPES.has(body.type)
      ? body.type
      : "Job";
  const status =
    typeof body.status === "string" && ALLOWED_STATUSES.has(body.status)
      ? body.status
      : "published";

  const applyMode = body.apply_mode === "external" ? "external" : "internal";
  let applicationLink = "apply";
  if (applyMode === "external") {
    const ext = normalizeHttpUrl(
      typeof body.application_link === "string" ? body.application_link : "",
    );
    if (!ext) {
      return NextResponse.json(
        { error: "External application URL must be a valid http or https link." },
        { status: 400 },
      );
    }
    applicationLink = ext;
  }

  const applicationMethod =
    body.application_method === "email" ? "email" : "dashboard";

  const rawContactEmail =
    typeof body.contact_email === "string"
      ? body.contact_email.trim().toLowerCase()
      : "";
  if (rawContactEmail && !EMAIL_REGEX.test(rawContactEmail)) {
    return NextResponse.json(
      { error: "Contact email must be a valid email address." },
      { status: 400 },
    );
  }

  const tags = Array.isArray(body.tags)
    ? body.tags
        .filter((t: unknown): t is string => typeof t === "string")
        .map((t: string) => t.trim())
        .filter(Boolean)
        .slice(0, 15)
    : typeof body.tags === "string"
      ? body.tags
          .split(",")
          .map((t: string) => t.trim())
          .filter(Boolean)
          .slice(0, 15)
      : [];

  const baseSlug = generateSlug(title) || `opportunity-${Date.now()}`;
  const { data: existingSlug } = await supabase
    .from("opportunities")
    .select("id")
    .eq("slug", baseSlug)
    .maybeSingle();

  const finalSlug = existingSlug
    ? `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`
    : baseSlug;

  const hintsObj =
    body.hints && typeof body.hints === "object"
      ? {
          bestCandidate:
            typeof (body.hints as Record<string, unknown>).bestCandidate === "string"
              ? String((body.hints as Record<string, unknown>).bestCandidate)
                  .trim()
                  .slice(0, 500)
              : "",
          winningTips: Array.isArray((body.hints as Record<string, unknown>).winningTips)
            ? ((body.hints as Record<string, unknown>).winningTips as unknown[])
                .filter((tip): tip is string => typeof tip === "string")
                .map((tip) => tip.trim())
                .filter(Boolean)
                .slice(0, 10)
            : [],
        }
      : { bestCandidate: "", winningTips: [] };

  const sanitizedFullDesc = sanitizeRichHtmlServer(
    typeof body.full_description === "string" ? body.full_description : "",
    50000,
  );
  const sanitizedReq =
    typeof body.requirements === "string"
      ? sanitizeRichHtmlServer(body.requirements, 20000) || null
      : null;
  const sanitizedBenefits =
    typeof body.benefits === "string"
      ? sanitizeRichHtmlServer(body.benefits, 20000) || null
      : null;

  const insertPayload = {
    title,
    slug: finalSlug,
    type,
    company_id: company.id,
    organization: company.name,
    location:
      typeof body.location === "string" && body.location.trim()
        ? body.location.trim().slice(0, 150)
        : company.country || "Kigali, Rwanda",
    salary:
      typeof body.salary === "string" ? body.salary.trim().slice(0, 120) || null : null,
    application_link: applicationLink,
    application_method: applicationMethod,
    contact_email: rawContactEmail || company.email || user.email,
    tags,
    description:
      typeof body.description === "string"
        ? body.description.trim().slice(0, 1000)
        : "",
    full_description:
      sanitizedFullDesc || `<p>${sanitizeRichHtmlServer(title, 200)}</p>`,
    requirements: sanitizedReq,
    benefits: sanitizedBenefits,
    seo_description:
      typeof body.seo_description === "string"
        ? body.seo_description.trim().slice(0, 320) || null
        : null,
    hints: hintsObj,
    status,
    featured: false,
    expires_at: ensureIsoTimestamp(body.expires_at),
  };

  const { data: created, error: createErr } = await supabase
    .from("opportunities")
    .insert(insertPayload)
    .select("*")
    .single();

  if (createErr || !created) {
    console.error("Failed to create opportunity:", createErr);
    return NextResponse.json(
      { error: "Failed to publish opportunity." },
      { status: 500 },
    );
  }

  await logCompanyAuditEvent(supabase, {
    companyId: company.id,
    actorUserId: user.id,
    actorEmail: user.email,
    action: "opportunity_created",
    targetType: "opportunities",
    targetId: created.id,
    details: { title, type },
  });

  return NextResponse.json({
    success: true,
    opportunity: created,
  });
}
