import { NextRequest, NextResponse } from "next/server";
import {
  escapeHtml,
  sendApplicationStatusEmail,
  sendBatchEmail,
} from "@/lib/email";
import { getEnv } from "@/lib/env";
import { EMAIL_REGEX, getEventAdminClient, UUID_REGEX } from "@/lib/event-service";
import { checkRateLimit } from "@/lib/rate-limit";
import { normalizeHttpUrl } from "@/lib/utils";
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
const ALLOWED_APP_STATUSES = new Set([
  "new",
  "shortlisted",
  "interview",
  "hired",
  "rejected",
]);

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

  const belongsById = oppRow.company_id === company.id;
  const belongsByLegacyOrg =
    oppRow.company_id === null &&
    typeof oppRow.organization === "string" &&
    oppRow.organization.trim().toLowerCase() === company.name.toLowerCase();

  if (!belongsById && !belongsByLegacyOrg) {
    return {
      errorStatus: 403,
      error:
        "Access denied: this opportunity does not belong to your claimed company.",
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
  const appPage = Math.max(
    1,
    Number.parseInt(request.nextUrl.searchParams.get("appPage") || "1", 10) || 1,
  );
  const appLimit = Math.min(
    200,
    Math.max(
      10,
      Number.parseInt(request.nextUrl.searchParams.get("appLimit") || "50", 10) ||
        50,
    ),
  );
  const appStatus = (
    request.nextUrl.searchParams.get("appStatus") || "all"
  ).trim();
  const appQ = (request.nextUrl.searchParams.get("appQ") || "")
    .trim()
    .toLowerCase();
  const exportAll = request.nextUrl.searchParams.get("exportCsv") === "1";

  const { data: allApps } = await supabase
    .from("applications")
    .select("*")
    .eq("opportunity_id", opportunityId)
    .order("created_at", { ascending: false })
    .limit(exportAll ? 5000 : 2000);

  const normalizedApps = (allApps ?? []).map((a) => ({
    ...a,
    status: typeof a.status === "string" && a.status ? a.status : "new",
  }));

  const filtered = normalizedApps.filter((app) => {
    if (appStatus !== "all" && app.status !== appStatus) return false;
    if (!appQ) return true;
    const hay = [
      app.name,
      app.company_name,
      app.email,
      app.tender_email,
      app.phone,
      app.location,
      app.cover_letter,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return hay.includes(appQ);
  });

  const totalFiltered = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / appLimit));
  const safePage = Math.min(appPage, totalPages);
  const startIdx = (safePage - 1) * appLimit;
  const pagedApps = exportAll
    ? filtered
    : filtered.slice(startIdx, startIdx + appLimit);

  const statusCounts: Record<string, number> = {
    all: normalizedApps.length,
    new: 0,
    shortlisted: 0,
    interview: 0,
    hired: 0,
    rejected: 0,
  };
  for (const a of normalizedApps) {
    statusCounts[a.status] = (statusCounts[a.status] || 0) + 1;
  }

  return NextResponse.json({
    opportunity: oppRow,
    applications: pagedApps,
    statusCounts,
    pagination: {
      page: safePage,
      limit: appLimit,
      total: totalFiltered,
      totalPages,
    },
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

  const { user, supabase, company, oppRow } = scoped;

  // 1. Update individual applicant status / notes + optional Comms Worker email
  if (body.section === "application_status") {
    const applicationId =
      typeof body.applicationId === "string" && UUID_REGEX.test(body.applicationId)
        ? body.applicationId
        : null;
    if (!applicationId) {
      return NextResponse.json(
        { error: "Valid application ID is required." },
        { status: 400 },
      );
    }

    const nextStatus =
      typeof body.status === "string" && ALLOWED_APP_STATUSES.has(body.status)
        ? body.status
        : null;
    if (!nextStatus) {
      return NextResponse.json(
        { error: "Invalid application status." },
        { status: 400 },
      );
    }

    const reviewerNotes =
      typeof body.reviewer_notes === "string"
        ? body.reviewer_notes.trim().slice(0, 2000) || null
        : undefined;

    const { data: appRow } = await supabase
      .from("applications")
      .select("id, name, company_name, email, tender_email, status")
      .eq("id", applicationId)
      .eq("opportunity_id", opportunityId)
      .maybeSingle();

    if (!appRow) {
      return NextResponse.json(
        { error: "Application not found for this opportunity." },
        { status: 404 },
      );
    }

    const nowIso = new Date().toISOString();
    const updateAppPayload: Record<string, unknown> = {
      status: nextStatus,
      reviewed_by: user.email,
      reviewed_at: nowIso,
      updated_at: nowIso,
      ...(reviewerNotes !== undefined ? { reviewer_notes: reviewerNotes } : {}),
    };

    const { error: appUpdateErr } = await supabase
      .from("applications")
      .update(updateAppPayload)
      .eq("id", applicationId)
      .eq("opportunity_id", opportunityId);

    if (appUpdateErr) {
      if (appUpdateErr.code === "42703") {
        return NextResponse.json(
          {
            error:
              "Application pipeline columns are missing. Please run company_management_v2_migration.sql in your Supabase SQL Editor.",
          },
          { status: 503 },
        );
      }
      return NextResponse.json(
        { error: "Failed to update application status." },
        { status: 500 },
      );
    }

    let emailed = false;
    let emailWarning: string | null = null;
    const candidateEmail = (appRow.email || appRow.tender_email || "")
      .trim()
      .toLowerCase();

    if (
      body.notifyCandidate === true &&
      candidateEmail &&
      EMAIL_REGEX.test(candidateEmail)
    ) {
      try {
        await sendApplicationStatusEmail({
          to: candidateEmail,
          candidateName: appRow.name || appRow.company_name || "Applicant",
          companyName: company.name,
          opportunityTitle: oppRow.title,
          status: nextStatus,
          customMessage:
            typeof body.customMessage === "string"
              ? body.customMessage.trim().slice(0, 2000)
              : null,
          replyTo: oppRow.contact_email || company.email || user.email,
        });
        emailed = true;
      } catch {
        emailWarning =
          "Application status saved, but the candidate email via comms worker could not be delivered.";
      }
    }

    await logCompanyAuditEvent(supabase, {
      companyId: company.id,
      actorUserId: user.id,
      actorEmail: user.email,
      action: "application_status_updated",
      targetType: "applications",
      targetId: applicationId,
      details: { opportunityId, status: nextStatus, emailed },
    });

    return NextResponse.json({
      success: true,
      status: nextStatus,
      emailed,
      warning: emailWarning,
    });
  }

  // 2. Batch communicate with opportunity applicants via Comms Worker
  if (body.section === "broadcast_applicants") {
    const rate = checkRateLimit(request, {
      bucket: "opportunity_applicant_broadcast",
      limit: 5,
      windowMs: 15 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many applicant emails sent recently. Wait a few minutes." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
      );
    }

    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const targetStatus =
      typeof body.targetStatus === "string" ? body.targetStatus.trim() : "all";

    if (subject.length < 3 || subject.length > 180) {
      return NextResponse.json(
        { error: "Subject must be between 3 and 180 characters." },
        { status: 400 },
      );
    }
    if (message.length < 10 || message.length > 8000) {
      return NextResponse.json(
        { error: "Message must be between 10 and 8,000 characters." },
        { status: 400 },
      );
    }

    const { data: apps } = await supabase
      .from("applications")
      .select("email, tender_email, status")
      .eq("opportunity_id", opportunityId)
      .limit(5000);

    const recipients: string[] = [];
    for (const a of apps ?? []) {
      const st = typeof a.status === "string" && a.status ? a.status : "new";
      if (targetStatus !== "all" && st !== targetStatus) continue;
      const em = (a.email || a.tender_email || "").trim().toLowerCase();
      if (em && EMAIL_REGEX.test(em)) {
        recipients.push(em);
      }
    }

    const uniqueRecipients = Array.from(new Set(recipients));
    if (uniqueRecipients.length === 0) {
      return NextResponse.json(
        { error: "No matching applicants with valid email addresses found." },
        { status: 400 },
      );
    }

    const html = `
      <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b; line-height: 1.6;">
        <div style="background-color: #0f172a; color: #ffffff; padding: 24px 28px; border-radius: 12px 12px 0 0;">
          <p style="margin: 0 0 6px; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #93c5fd; font-weight: 700;">${escapeHtml(company.name)} via Techinika</p>
          <h2 style="margin: 0; font-size: 20px; font-weight: 800;">${escapeHtml(oppRow.title)}</h2>
        </div>
        <div style="background-color: #ffffff; padding: 28px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px;">
          <div style="font-size: 14px; color: #0f172a;">${escapeHtml(message).replace(/\n/g, "<br />")}</div>
          <hr style="margin: 24px 0; border: none; border-top: 1px solid #e2e8f0;" />
          <p style="color: #64748b; font-size: 12px; margin: 0;">Reply directly to reach the hiring team at ${escapeHtml(company.name)}.</p>
        </div>
      </div>
    `;

    try {
      const result = await sendBatchEmail({
        toList: uniqueRecipients,
        subject,
        html,
        text: `${oppRow.title} — ${company.name}\n\n${message}`,
        from:
          getEnv("SMTP_FROM") || '"Techinika Opportunities" <no-reply@techinika.com>',
        replyTo: oppRow.contact_email || company.email || user.email,
      });

      await logCompanyAuditEvent(supabase, {
        companyId: company.id,
        actorUserId: user.id,
        actorEmail: user.email,
        action: "opportunity_applicants_broadcast",
        targetType: "opportunities",
        targetId: opportunityId,
        details: {
          targetStatus,
          recipientCount: uniqueRecipients.length,
          subject,
        },
      });

      return NextResponse.json({
        success: true,
        recipientCount: uniqueRecipients.length,
        sent: result.sent ?? uniqueRecipients.length,
      });
    } catch {
      return NextResponse.json(
        {
          error:
            "Comms worker failed to deliver candidate broadcast. Please check worker configuration.",
        },
        { status: 502 },
      );
    }
  }

  // 3. Standard opportunity edit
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

  const sanitizedFullDesc =
    typeof body.full_description === "string"
      ? sanitizeRichHtmlServer(body.full_description, 50000)
      : oppRow.full_description;
  const sanitizedReq =
    body.requirements !== undefined
      ? typeof body.requirements === "string"
        ? sanitizeRichHtmlServer(body.requirements, 20000) || null
        : null
      : oppRow.requirements;
  const sanitizedBenefits =
    body.benefits !== undefined
      ? typeof body.benefits === "string"
        ? sanitizeRichHtmlServer(body.benefits, 20000) || null
        : null
      : oppRow.benefits;

  const updatePayload = {
    title,
    type,
    status,
    company_id: company.id,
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
    full_description: sanitizedFullDesc,
    requirements: sanitizedReq,
    benefits: sanitizedBenefits,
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

  const { user, supabase, company } = scoped;
  const { error: delErr } = await supabase
    .from("opportunities")
    .delete()
    .eq("id", opportunityId);

  if (delErr) {
    return NextResponse.json(
      { error: "Failed to delete opportunity." },
      { status: 500 },
    );
  }

  await logCompanyAuditEvent(supabase, {
    companyId: company.id,
    actorUserId: user.id,
    actorEmail: user.email,
    action: "opportunity_deleted",
    targetType: "opportunities",
    targetId: opportunityId,
  });

  return NextResponse.json({ success: true });
}
