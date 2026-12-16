import { NextRequest, NextResponse } from "next/server";
import { sendTeamInviteEmail } from "@/lib/email";
import { EMAIL_REGEX, getEventAdminClient, UUID_REGEX } from "@/lib/event-service";
import { normalizeHttpUrl } from "@/lib/utils";
import {
  authenticateCompanyPortalRequest,
  doesEmailMatchWebsiteDomain,
  extractWebsiteDomain,
  getCompanyTeamMembers,
  isSameOriginRequest,
  logCompanyAuditEvent,
  normalizeEmailList,
  resolveAuthorizedCompany,
  type CompanyMemberRole,
} from "@/lib/company-auth";

const ALLOWED_COMPANY_ROLES = new Set([
  "Hiring",
  "Event Organizer",
  "Startup Company",
  "Partner",
  "Other",
]);

export async function PATCH(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  const user = await authenticateCompanyPortalRequest(request);
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required" },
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

  const { company, forbidden } = await resolveAuthorizedCompany(
    supabase,
    user,
    companyId || null,
  );

  if (forbidden || !company) {
    return NextResponse.json(
      { error: "You are not authorized to update this company." },
      { status: 403 },
    );
  }

  const isOwner = company.currentUserRole === "owner";

  const name =
    typeof body.name === "string" ? body.name.trim() : company.name;
  if (!name || name.length < 2 || name.length > 140) {
    return NextResponse.json(
      { error: "Company name must be between 2 and 140 characters." },
      { status: 400 },
    );
  }

  const description =
    typeof body.description === "string"
      ? body.description.trim().slice(0, 5000)
      : company.description || "";

  const industry =
    typeof body.industry === "string"
      ? body.industry.trim().slice(0, 100)
      : company.industry || "";

  const country =
    typeof body.country === "string"
      ? body.country.trim().slice(0, 100)
      : company.country || "";

  const location =
    typeof body.location === "string"
      ? body.location.trim().slice(0, 200)
      : company.location || "";

  const rawWebsite =
    typeof body.website === "string"
      ? body.website.trim()
      : company.website || "";
  const website = rawWebsite ? normalizeHttpUrl(rawWebsite) : null;
  if (rawWebsite && !website) {
    return NextResponse.json(
      { error: "Website must be a valid http or https URL." },
      { status: 400 },
    );
  }

  const rawEmail =
    typeof body.email === "string"
      ? body.email.trim().toLowerCase()
      : company.email || "";
  if (rawEmail && !EMAIL_REGEX.test(rawEmail)) {
    return NextResponse.json(
      { error: "Please enter a valid company email address." },
      { status: 400 },
    );
  }

  const rawLogoUrl =
    typeof body.logo_url === "string" ? body.logo_url.trim() : "";
  const logoUrl = rawLogoUrl ? normalizeHttpUrl(rawLogoUrl) : null;
  if (rawLogoUrl && !logoUrl) {
    return NextResponse.json(
      { error: "Logo URL must be a valid http or https URL." },
      { status: 400 },
    );
  }

  const imageRef =
    typeof body.image_ref === "string" && UUID_REGEX.test(body.image_ref.trim())
      ? body.image_ref.trim()
      : body.image_ref === null
        ? null
        : company.image_ref;

  const rawRoles = Array.isArray(body.roles)
    ? body.roles.filter(
        (r: unknown): r is string =>
          typeof r === "string" && ALLOWED_COMPANY_ROLES.has(r),
      )
    : company.roles;

  const tags =
    typeof body.tags === "string"
      ? body.tags
          .split(",")
          .map((t: string) => t.trim())
          .filter(Boolean)
          .slice(0, 20)
          .join(", ")
      : company.tags || "";

  const learnMoreLinks = Array.isArray(body.learn_more_links)
    ? (body.learn_more_links as unknown[])
        .filter((item): item is string => typeof item === "string")
        .map((item) => normalizeHttpUrl(item))
        .filter((url): url is string => Boolean(url))
        .slice(0, 10)
    : company.learn_more_links;

  const rawMomoCode =
    typeof body.momo_pay_code === "string"
      ? body.momo_pay_code.trim()
      : company.momo_pay_code || "";
  if (rawMomoCode && !/^[A-Za-z0-9*#+\-\s]{3,40}$/.test(rawMomoCode)) {
    return NextResponse.json(
      {
        error:
          "MoMo Pay code can only include numbers, letters, spaces, *, #, or - (3-40 chars).",
      },
      { status: 400 },
    );
  }

  const rawMomoName =
    typeof body.momo_pay_name === "string"
      ? body.momo_pay_name.trim().slice(0, 120)
      : company.momo_pay_name || "";

  const requestedOrgEmails =
    body.organizer_emails !== undefined
      ? normalizeEmailList(body.organizer_emails)
      : company.organizer_emails;

  const requestedActive =
    typeof body.is_active === "boolean" ? body.is_active : company.is_active;

  // RBAC: Editors cannot change payout destination, active/discontinued status, team access, or verified email/website
  if (!isOwner) {
    const momoChanged =
      rawMomoCode !== (company.momo_pay_code || "") ||
      rawMomoName !== (company.momo_pay_name || "");
    const statusChanged = requestedActive !== company.is_active;
    const websiteChanged = (website || null) !== (company.website || null);
    const emailChanged = (rawEmail || null) !== (company.email || null);
    const teamChanged =
      JSON.stringify([...requestedOrgEmails].sort()) !==
        JSON.stringify([...company.organizer_emails].sort()) ||
      body.team_roles !== undefined;

    if (
      momoChanged ||
      statusChanged ||
      websiteChanged ||
      emailChanged ||
      teamChanged
    ) {
      return NextResponse.json(
        {
          error:
            "Only a verified company owner can change team access, MoMo payout settings, official email/website, or operating status.",
        },
        { status: 403 },
      );
    }
  }

  const organizerEmails = isOwner
    ? [...requestedOrgEmails]
    : company.organizer_emails;

  if (
    company.claimed_by_user_id !== user.id &&
    rawEmail !== user.email &&
    !organizerEmails.includes(user.email)
  ) {
    organizerEmails.unshift(user.email);
  }

  const nextSiteDomain = extractWebsiteDomain(website);
  let nextVerifiedDomain = company.verified_domain;
  if (company.verified_domain && nextSiteDomain !== company.verified_domain) {
    nextVerifiedDomain = doesEmailMatchWebsiteDomain(user.email, website)
      ? nextSiteDomain
      : null;
  }

  const updateData: Record<string, unknown> = {
    name,
    description,
    industry: industry || null,
    country: country || null,
    location: location || null,
    website,
    email: rawEmail || null,
    logo_url: logoUrl,
    image_ref: imageRef,
    roles: rawRoles,
    tags: tags || null,
    learn_more_links: learnMoreLinks,
    is_active: requestedActive,
    momo_pay_code: rawMomoCode || null,
    momo_pay_name: rawMomoName || null,
    organizer_emails: organizerEmails,
    verified_domain: nextVerifiedDomain,
    updated_at: new Date().toISOString(),
  };

  let { error: updateErr } = await supabase
    .from("featured_startups")
    .update(updateData)
    .eq("id", company.id);

  if (updateErr?.code === "42703") {
    const fallbackData = { ...updateData };
    delete fallbackData.updated_at;
    delete fallbackData.verified_domain;
    const retry = await supabase
      .from("featured_startups")
      .update(fallbackData)
      .eq("id", company.id);
    updateErr = retry.error;
  }

  if (updateErr) {
    console.error("Failed to update featured_startups:", updateErr);
    return NextResponse.json(
      { error: "Failed to save company profile updates." },
      { status: 500 },
    );
  }

  let invitesSent = 0;
  let inviteWarning: string | null = null;

  if (isOwner) {
    const prevSet = new Set(company.organizer_emails);
    const nextSet = new Set(organizerEmails);

    // 1. Prune removed teammates from user_company (never remove primary owner)
    const removedEmails = company.organizer_emails.filter(
      (em) => !nextSet.has(em) && em !== rawEmail,
    );
    for (const removed of removedEmails) {
      let delQuery = supabase
        .from("user_company")
        .delete()
        .eq("company_id", company.id)
        .ilike("user_email", removed);
      if (company.claimed_by_user_id) {
        delQuery = delQuery.neq("user_id", company.claimed_by_user_id);
      }
      await delQuery;
    }

    // 2. Sync user_company role updates (owner vs editor)
    const teamRolesMap: Record<string, CompanyMemberRole> = {};
    if (body.team_roles && typeof body.team_roles === "object") {
      for (const [k, v] of Object.entries(
        body.team_roles as Record<string, unknown>,
      )) {
        const cleanEm = k.trim().toLowerCase();
        if (EMAIL_REGEX.test(cleanEm) && (v === "owner" || v === "editor")) {
          teamRolesMap[cleanEm] = v;
        }
      }
    }

    for (const [em, targetRole] of Object.entries(teamRolesMap)) {
      if (!nextSet.has(em) && em !== rawEmail) continue;
      let roleUpdate = supabase
        .from("user_company")
        .update({ role: targetRole, updated_at: new Date().toISOString() })
        .eq("company_id", company.id)
        .ilike("user_email", em);
      if (company.claimed_by_user_id) {
        roleUpdate = roleUpdate.neq("user_id", company.claimed_by_user_id);
      }
      await roleUpdate;
    }

    // 3. Notify newly added teammates via comms worker
    const addedEmails = organizerEmails.filter(
      (em) => !prevSet.has(em) && em !== user.email,
    );
    if (addedEmails.length > 0) {
      const manageUrl = `${request.nextUrl.origin}/companies/manage`;
      for (const added of addedEmails) {
        try {
          await sendTeamInviteEmail({
            to: added,
            companyName: name,
            invitedByEmail: user.email,
            role: teamRolesMap[added] || "editor",
            manageUrl,
          });
          invitesSent += 1;
        } catch {
          inviteWarning =
            "Company saved, though one or more team invite emails could not be delivered via comms worker.";
        }
      }
    }
  }

  await logCompanyAuditEvent(supabase, {
    companyId: company.id,
    actorUserId: user.id,
    actorEmail: user.email,
    action: "company_profile_updated",
    targetType: "featured_startups",
    targetId: company.id,
    details: { isOwner, invitesSent },
  });

  const { company: refreshed } = await resolveAuthorizedCompany(
    supabase,
    user,
    company.id,
  );
  const teamMembers = refreshed
    ? await getCompanyTeamMembers(supabase, refreshed)
    : [];

  return NextResponse.json({
    success: true,
    invitesSent,
    warning: inviteWarning,
    company: refreshed ? { ...refreshed, teamMembers } : null,
  });
}
