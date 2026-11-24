import { NextRequest, NextResponse } from "next/server";
import { EMAIL_REGEX, getEventAdminClient, UUID_REGEX } from "@/lib/event-service";
import {
  canAccessCompany,
  getOrganizerSessionFromRequest,
  isSameOriginRequest,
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
  const requestedCompanyId =
    request.nextUrl.searchParams.get("companyId")?.trim() || "";

  if (requestedCompanyId && !UUID_REGEX.test(requestedCompanyId)) {
    return NextResponse.json({ error: "Invalid company ID" }, { status: 400 });
  }

  if (!canAccessCompany(scope, requestedCompanyId || null)) {
    return NextResponse.json(
      {
        companies: [],
        isPlatformStaff: false,
        error: requestedCompanyId
          ? "You are not authorized to view or edit this company's settings."
          : "You currently have event-level scanner access only. Company profile settings can only be viewed or edited by an email associated with the company.",
      },
      { status: 403 },
    );
  }

  const scopedCompanies = requestedCompanyId
    ? scope.companies.filter((c) => c.id === requestedCompanyId)
    : scope.companies;

  return NextResponse.json({
    companies: scopedCompanies,
    isPlatformStaff: scope.isPlatformStaff,
  });
}

export async function PATCH(request: NextRequest) {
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

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Invalid request payload" },
      { status: 400 },
    );
  }

  const companyId =
    typeof body.companyId === "string" ? body.companyId.trim() : "";
  if (!companyId || !UUID_REGEX.test(companyId)) {
    return NextResponse.json(
      { error: "Valid company ID is required" },
      { status: 400 },
    );
  }

  const scope = await resolveOrganizerScope(
    supabase,
    session.email,
    session.userId,
  );
  const canEditCompany =
    scope.isPlatformStaff || scope.companyIds.includes(companyId);

  if (!canEditCompany) {
    return NextResponse.json(
      { error: "You do not have permission to update this company profile" },
      { status: 403 },
    );
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name || name.length < 2 || name.length > 120) {
    return NextResponse.json(
      { error: "Company name must be between 2 and 120 characters" },
      { status: 400 },
    );
  }

  const rawEmail = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (rawEmail && !EMAIL_REGEX.test(rawEmail)) {
    return NextResponse.json(
      { error: "Please enter a valid company email address" },
      { status: 400 },
    );
  }

  const rawMomoCode =
    typeof body.momoPayCode === "string" ? body.momoPayCode.trim() : "";
  if (rawMomoCode && !/^[A-Za-z0-9*#+\-\s]{3,40}$/.test(rawMomoCode)) {
    return NextResponse.json(
      {
        error:
          "MoMo Pay code can only include numbers, letters, spaces, *, #, or - (3–40 characters)",
      },
      { status: 400 },
    );
  }

  const rawMomoName =
    typeof body.momoPayName === "string" ? body.momoPayName.trim() : "";
  if (rawMomoName.length > 120) {
    return NextResponse.json(
      { error: "MoMo Pay account name must be 120 characters or fewer" },
      { status: 400 },
    );
  }

  const organizerEmails = normalizeEmailList(body.organizerEmails);

  const { data: updated, error: updateErr } = await supabase
    .from("featured_startups")
    .update({
      name,
      email: rawEmail || null,
      momo_pay_code: rawMomoCode || null,
      momo_pay_name: rawMomoName || null,
      organizer_emails: organizerEmails,
    })
    .eq("id", companyId)
    .select("id, name, slug, email, momo_pay_code, momo_pay_name, organizer_emails")
    .maybeSingle();

  if (updateErr) {
    if (
      updateErr.code === "42703" ||
      updateErr.message?.includes("does not exist")
    ) {
      return NextResponse.json(
        {
          error:
            "Company settings columns are not in the database yet. Please run company_organizer_settings_migration.sql in your Supabase SQL Editor.",
        },
        { status: 503 },
      );
    }
    return NextResponse.json(
      { error: "Failed to save company profile settings" },
      { status: 500 },
    );
  }

  if (!updated) {
    return NextResponse.json({ error: "Company not found" }, { status: 404 });
  }

  return NextResponse.json({
    success: true,
    company: {
      id: updated.id,
      name: updated.name,
      slug: updated.slug,
      email: updated.email ? updated.email.trim().toLowerCase() : null,
      momo_pay_code: updated.momo_pay_code || null,
      momo_pay_name: updated.momo_pay_name || null,
      organizer_emails: normalizeEmailList(updated.organizer_emails),
    },
  });
}
