import { NextRequest, NextResponse } from "next/server";
import { EMAIL_REGEX, getEventAdminClient, UUID_REGEX } from "@/lib/event-service";
import { normalizeHttpUrl } from "@/lib/utils";
import {
  authenticateCompanyPortalRequest,
  isSameOriginRequest,
  resolveAuthorizedCompany,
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

async function loadScopedOpportunity(
  opportunityId: string,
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

  if (!UUID_REGEX.test(opportunityId)) {
    return { errorStatus: 400, error: "Invalid opportunity ID" };
  }

  const { company, forbidden } = await resolveAuthorizedCompany(
    supabase,
    user,
    companyIdHint || null,
  );
  if (forbidden || !company) {
    return {
      errorStatus: 403,
      error: "You are not authorized to manage this company's opportunities.",
    };
  }

  const { data: oppRow, error: oppErr } = await supabase
    .from("opportunities")
    .select("*")
    .eq("id", opportunityId)
    .maybeSingle();

  if (oppErr || !oppRow) {
    return { errorStatus: 404, error: "Opportunity not found" };
  }

  if (oppRow.company_id !== company.id) {
    return {
      errorStatus: 403,
      error: "Access denied: this opportunity does not belong to your claimed company.",
    };
  }

  return { user, supabase, company, oppRow };
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ opportunityId: string }> },
) {
  const { opportunityId } = await params;
  const companyId = request.nextUrl.searchParams.get("companyId")?.trim() || null;
  const scoped = await loadScopedOpportunity(opportunityId, request, companyId);
  if ("error" in scoped) {
    return NextResponse.json({ error: scoped.error }, { status: scoped.errorStatus });
  }

  const { supabase, oppRow } = scoped;
  const { data: applications } = await supabase
    .from("applications")
    .select("*")
    .eq("opportunity_id", opportunityId)
    .order("created_at", { ascending: false })
    .limit(200);

  return NextResponse.json({
    opportunity: oppRow,
    applications: applications ?? [],
  });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ opportunityId: string }> },
) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  const { opportunityId } = await params;
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const companyId =
    typeof body.companyId === "string" ? body.companyId.trim() : null;
  const scoped = await loadScopedOpportunity(opportunityId, request, companyId);
  if ("error" in scoped) {
    return NextResponse.json({ error: scoped.error }, { status: scoped.errorStatus });
  }

  const { supabase, company, oppRow } = scoped;

  const title =
    typeof body.title === "string" ? body.title.trim() : oppRow.title;
  if (!title || title.length < 3 || title.length > 180) {
    return NextResponse.json(
      { error: "Opportunity title must be between 3 and 180 characters." },
      { status: 400 },
    );
  }

  const type =
    typeof body.type === "string" && ALLOWED_OPP_TYPES.has(body.type)
      ? body.type
      : oppRow.type;
  const status =
    typeof body.status === "string" && ALLOWED_STATUSES.has(body.status)
      ? body.status
      : oppRow.status;

  let applicationLink = oppRow.application_link || "apply";
  if (body.apply_mode === "internal") {
    applicationLink = "apply";
  } else if (body.apply_mode === "external") {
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

  const rawContactEmail =
    body.contact_email !== undefined
      ? typeof body.contact_email === "string"
        ? body.contact_email.trim().toLowerCase()
        : ""
      : oppRow.contact_email || "";

  if (rawContactEmail && !EMAIL_REGEX.test(rawContactEmail)) {
    return NextResponse.json(
      { error: "Contact email must be a valid email address." },
      { status: 400 },
    );
  }

  const tags =
    body.tags !== undefined
      ? Array.isArray(body.tags)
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
          : []
      : oppRow.tags;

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
      : oppRow.hints;

  const updatePayload = {
    title,
    type,
    status,
    organization: company.name,
    location:
      typeof body.location === "string"
        ? body.location.trim().slice(0, 150) || oppRow.location
        : oppRow.location,
    salary:
      body.salary !== undefined
        ? typeof body.salary === "string"
          ? body.salary.trim().slice(0, 120) || null
          : null
        : oppRow.salary,
    application_link: applicationLink,
    application_method:
      body.application_method === "email"
        ? "email"
        : body.application_method === "dashboard"
          ? "dashboard"
          : oppRow.application_method || "dashboard",
    contact_email: rawContactEmail || null,
    tags,
    description:
      typeof body.description === "string"
        ? body.description.trim().slice(0, 1000)
        : oppRow.description,
    full_description:
      typeof body.full_description === "string"
        ? body.full_description.trim().slice(0, 50000)
        : oppRow.full_description,
    requirements:
      body.requirements !== undefined
        ? typeof body.requirements === "string"
          ? body.requirements.trim().slice(0, 20000) || null
          : null
        : oppRow.requirements,
    benefits:
      body.benefits !== undefined
        ? typeof body.benefits === "string"
          ? body.benefits.trim().slice(0, 20000) || null
          : null
        : oppRow.benefits,
    seo_description:
      body.seo_description !== undefined
        ? typeof body.seo_description === "string"
          ? body.seo_description.trim().slice(0, 320) || null
          : null
        : oppRow.seo_description,
    hints: hintsObj,
    expires_at:
      body.expires_at === null || body.expires_at === ""
        ? null
        : body.expires_at !== undefined
          ? ensureIsoTimestamp(body.expires_at)
          : oppRow.expires_at,
    updated_at: new Date().toISOString(),
  };

  const { data: updated, error: updateErr } = await supabase
    .from("opportunities")
    .update(updatePayload)
    .eq("id", opportunityId)
    .eq("company_id", company.id)
    .select("*")
    .single();

  if (updateErr || !updated) {
    return NextResponse.json(
      { error: "Failed to update opportunity." },
      { status: 500 },
    );
  }

  return NextResponse.json({
    success: true,
    opportunity: updated,
  });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ opportunityId: string }> },
) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  const { opportunityId } = await params;
  const companyId = request.nextUrl.searchParams.get("companyId")?.trim() || null;
  const scoped = await loadScopedOpportunity(opportunityId, request, companyId);
  if ("error" in scoped) {
    return NextResponse.json({ error: scoped.error }, { status: scoped.errorStatus });
  }

  const { supabase, company } = scoped;
  const { error: delErr } = await supabase
    .from("opportunities")
    .delete()
    .eq("id", opportunityId)
    .eq("company_id", company.id);

  if (delErr) {
    return NextResponse.json(
      { error: "Failed to delete opportunity." },
      { status: 500 },
    );
  }

  return NextResponse.json({ success: true });
}
