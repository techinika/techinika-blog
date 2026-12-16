import { NextRequest, NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { escapeHtml, sendEmail } from "@/lib/email";
import { getEnv } from "@/lib/env";
import { EMAIL_REGEX, getEventAdminClient, UUID_REGEX } from "@/lib/event-service";
import { checkRateLimit } from "@/lib/rate-limit";
import { generateSlug, normalizeHttpUrl } from "@/lib/utils";
import {
  attachPortalSessionCookie,
  authenticateCompanyPortalRequest,
  doesEmailMatchWebsiteDomain,
  extractWebsiteDomain,
  generateSixDigitCode,
  generateVerificationToken,
  isCorporateEmailDomain,
  isSameOriginRequest,
  logCompanyAuditEvent,
  maskEmail,
  normalizeEmailList,
  resolveAuthorizedCompany,
  sha256Hex,
  verifyWebsiteOwnershipProof,
} from "@/lib/company-auth";

const ALLOWED_COMPANY_ROLES = new Set([
  "Hiring",
  "Event Organizer",
  "Startup Company",
  "Partner",
  "Other",
]);

const OTP_COOLDOWN_SECONDS = 60;

async function finalizeCompanyClaim(
  supabase: SupabaseClient,
  params: {
    companyId: string;
    userId: string;
    userEmail: string;
    primaryCompanyEmail: string | null;
    existingOrganizerEmails: string[];
    method: string;
    verifiedDomain: string | null;
    verifiedCompanyEmail?: string | null;
  },
): Promise<{ conflict: boolean }> {
  const nowIso = new Date().toISOString();
  const nextOrgEmails = new Set<string>(params.existingOrganizerEmails);

  if (
    params.userEmail &&
    params.userEmail !== (params.primaryCompanyEmail || "").toLowerCase()
  ) {
    nextOrgEmails.add(params.userEmail);
  }
  if (
    params.verifiedCompanyEmail &&
    params.verifiedCompanyEmail !== (params.primaryCompanyEmail || "").toLowerCase()
  ) {
    nextOrgEmails.add(params.verifiedCompanyEmail);
  }

  const updatePayload: Record<string, unknown> = {
    organizer_emails: Array.from(nextOrgEmails),
    claimed_by_user_id: params.userId,
    claimed_at: nowIso,
    verification_method: params.method,
    verified_domain: params.verifiedDomain,
    status: "published",
    updated_at: nowIso,
  };

  const { data: claimedRow, error: updateErr } = await supabase
    .from("featured_startups")
    .update(updatePayload)
    .eq("id", params.companyId)
    .or(`claimed_by_user_id.is.null,claimed_by_user_id.eq.${params.userId}`)
    .select("id")
    .maybeSingle();

  if (updateErr) {
    if (updateErr.code === "42703") {
      await supabase
        .from("featured_startups")
        .update({ organizer_emails: Array.from(nextOrgEmails), status: "published" })
        .eq("id", params.companyId);
    } else {
      throw new Error("Failed to save company claim record");
    }
  } else if (!claimedRow?.id) {
    return { conflict: true };
  }

  // Upsert user_company owner link
  const { error: memErr } = await supabase.from("user_company").upsert(
    {
      user_id: params.userId,
      company_id: params.companyId,
      role: "owner",
      user_email: params.userEmail,
      updated_at: nowIso,
    },
    { onConflict: "user_id,company_id" },
  );

  if (memErr && memErr.code !== "42P01") {
    await supabase.from("user_company").upsert(
      {
        user_id: params.userId,
        company_id: params.companyId,
        role: "owner",
      },
      { onConflict: "user_id,company_id" },
    );
  }

  await logCompanyAuditEvent(supabase, {
    companyId: params.companyId,
    actorUserId: params.userId,
    actorEmail: params.userEmail,
    action: "company_claimed",
    targetType: "featured_startups",
    targetId: params.companyId,
    details: {
      method: params.method,
      verifiedDomain: params.verifiedDomain,
    },
  });

  return { conflict: false };
}

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  const rate = checkRateLimit(request, {
    bucket: "company_claim",
    limit: 20,
    windowMs: 10 * 60 * 1000,
  });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many claim attempts. Please wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  const user = await authenticateCompanyPortalRequest(request);
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required at auth.techinika.com" },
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

  const action = typeof body.action === "string" ? body.action.trim() : "";

  // Enforce one company per user unless already linked to target company
  const { companies: existingCompanies } = await resolveAuthorizedCompany(
    supabase,
    user,
  );

  // 0. Create & register an unlisted company in featured_startups
  if (action === "create_company") {
    if (existingCompanies.length > 0) {
      return NextResponse.json(
        {
          error:
            "Your account is already linked to a claimed company. Each account manages its claimed company.",
        },
        { status: 403 },
      );
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (name.length < 2 || name.length > 140) {
      return NextResponse.json(
        { error: "Company name must be between 2 and 140 characters." },
        { status: 400 },
      );
    }

    const rawWebsite =
      typeof body.website === "string" ? body.website.trim() : "";
    const website = rawWebsite ? normalizeHttpUrl(rawWebsite) : null;
    if (rawWebsite && !website) {
      return NextResponse.json(
        { error: "Website must be a valid http or https URL." },
        { status: 400 },
      );
    }

    const rawEmail =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (rawEmail && !EMAIL_REGEX.test(rawEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid company email address." },
        { status: 400 },
      );
    }

    if (!website && !rawEmail) {
      return NextResponse.json(
        {
          error:
            "Provide at least an official website URL or company contact email so ownership can be verified.",
        },
        { status: 400 },
      );
    }

    const siteDomain = extractWebsiteDomain(website);
    const safeNameQ = name.replace(/[,()%*\\]/g, " ").trim();

    // Prevent duplicate company records by exact name or domain
    const duplicateChecks = [
      supabase
        .from("featured_startups")
        .select("id, name, slug, website")
        .ilike("name", safeNameQ)
        .limit(5),
    ];
    if (siteDomain) {
      duplicateChecks.push(
        supabase
          .from("featured_startups")
          .select("id, name, slug, website")
          .ilike("website", `%${siteDomain}%`)
          .limit(5),
      );
    }

    const dupResults = await Promise.all(duplicateChecks);
    for (const dupRes of dupResults) {
      for (const row of dupRes.data ?? []) {
        const existingDomain = extractWebsiteDomain(row.website);
        if (
          row.name?.toLowerCase() === name.toLowerCase() ||
          (siteDomain && existingDomain === siteDomain)
        ) {
          return NextResponse.json(
            {
              error: `"${row.name}" is already listed in the directory. Select it from the list to verify and claim it.`,
              existingCompanyId: row.id,
              existingCompanyName: row.name,
            },
            { status: 409 },
          );
        }
      }
    }

    const baseSlug = generateSlug(name) || `company-${Date.now()}`;
    const { data: slugCheck } = await supabase
      .from("featured_startups")
      .select("id")
      .eq("slug", baseSlug)
      .maybeSingle();

    const finalSlug = slugCheck
      ? `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`
      : baseSlug;

    const roles = Array.isArray(body.roles)
      ? body.roles.filter(
          (r: unknown): r is string =>
            typeof r === "string" && ALLOWED_COMPANY_ROLES.has(r),
        )
      : ["Startup Company"];

    const matchesEmail = rawEmail === user.email;
    const matchesDomain = doesEmailMatchWebsiteDomain(user.email, website);
    const canInstantClaim = matchesEmail || matchesDomain;

    const nowIso = new Date().toISOString();
    const insertPayload: Record<string, unknown> = {
      name,
      slug: finalSlug,
      lang: "en",
      industry:
        typeof body.industry === "string"
          ? body.industry.trim().slice(0, 100) || null
          : null,
      country:
        typeof body.country === "string"
          ? body.country.trim().slice(0, 100) || "Rwanda"
          : "Rwanda",
      location:
        typeof body.location === "string"
          ? body.location.trim().slice(0, 200) || null
          : null,
      description:
        typeof body.description === "string"
          ? body.description.trim().slice(0, 5000) || null
          : null,
      website,
      email: rawEmail || null,
      roles: roles.length > 0 ? roles : ["Startup Company"],
      status: canInstantClaim ? "published" : "draft",
      is_active: true,
      is_featured: false,
      organizer_emails: canInstantClaim ? [user.email] : [],
      ...(canInstantClaim
        ? {
            claimed_by_user_id: user.id,
            claimed_at: nowIso,
            verification_method: matchesEmail ? "email_match" : "domain_match",
            verified_domain: siteDomain,
          }
        : {}),
      updated_at: nowIso,
    };

    let { data: created, error: createErr } = await supabase
      .from("featured_startups")
      .insert(insertPayload)
      .select("id, name, slug, website, email, industry, country")
      .single();

    if (createErr?.code === "42703") {
      delete insertPayload.claimed_by_user_id;
      delete insertPayload.claimed_at;
      delete insertPayload.verification_method;
      delete insertPayload.verified_domain;
      delete insertPayload.updated_at;
      const retry = await supabase
        .from("featured_startups")
        .insert(insertPayload)
        .select("id, name, slug, website, email, industry, country")
        .single();
      created = retry.data;
      createErr = retry.error;
    }

    if (createErr || !created) {
      return NextResponse.json(
        { error: "Failed to create company profile." },
        { status: 500 },
      );
    }

    if (canInstantClaim) {
      await supabase.from("user_company").upsert(
        {
          user_id: user.id,
          company_id: created.id,
          role: "owner",
          user_email: user.email,
          updated_at: nowIso,
        },
        { onConflict: "user_id,company_id" },
      );

      await logCompanyAuditEvent(supabase, {
        companyId: created.id,
        actorUserId: user.id,
        actorEmail: user.email,
        action: "company_created_and_claimed",
        targetType: "featured_startups",
        targetId: created.id,
        details: { method: matchesEmail ? "email_match" : "domain_match" },
      });

      const { company } = await resolveAuthorizedCompany(
        supabase,
        user,
        created.id,
      );
      return attachPortalSessionCookie(
        NextResponse.json({
          success: true,
          claimedImmediately: true,
          message: `${created.name} created and verified under your account.`,
          company,
        }),
        user,
        request,
      );
    }

    return NextResponse.json({
      success: true,
      claimedImmediately: false,
      message: `${created.name} created as a draft. Complete email code or website verification to claim and publish it.`,
      candidate: {
        id: created.id,
        name: created.name,
        slug: created.slug,
        website: created.website || null,
        websiteDomain: siteDomain,
        logoUrl: null,
        industry: created.industry || null,
        country: created.country || null,
        isClaimed: false,
        maskedEmail: maskEmail(created.email),
        canInstantMatchEmail: false,
        canInstantMatchDomain: false,
      },
    });
  }

  const companyId =
    typeof body.companyId === "string" ? body.companyId.trim() : "";

  if (!companyId || !UUID_REGEX.test(companyId)) {
    return NextResponse.json(
      { error: "Valid company ID is required" },
      { status: 400 },
    );
  }

  if (
    existingCompanies.length > 0 &&
    !existingCompanies.some((c) => c.id === companyId)
  ) {
    return NextResponse.json(
      {
        error:
          "Your account is already linked to a claimed company. Each account can manage only its claimed company.",
      },
      { status: 403 },
    );
  }

  let companyRow: {
    id: string;
    name: string;
    slug: string;
    email?: string | null;
    website?: string | null;
    organizer_emails?: unknown;
    claimed_by_user_id?: string | null;
  } | null = null;

  const { data: fullCompany, error: fetchErr } = await supabase
    .from("featured_startups")
    .select(
      "id, name, slug, email, website, organizer_emails, claimed_by_user_id",
    )
    .eq("id", companyId)
    .maybeSingle();

  if (!fetchErr) {
    companyRow = fullCompany;
  } else if (fetchErr.code === "42703") {
    const { data: basicCompany } = await supabase
      .from("featured_startups")
      .select("id, name, slug, email, website, organizer_emails")
      .eq("id", companyId)
      .maybeSingle();
    companyRow = basicCompany;
  }

  if (!companyRow) {
    return NextResponse.json({ error: "Company not found" }, { status: 404 });
  }

  const primaryEmail = (companyRow.email || "").trim().toLowerCase() || null;
  const orgEmails = normalizeEmailList(companyRow.organizer_emails);
  const siteDomain = extractWebsiteDomain(companyRow.website);

  if (
    companyRow.claimed_by_user_id &&
    companyRow.claimed_by_user_id !== user.id &&
    !orgEmails.includes(user.email)
  ) {
    return NextResponse.json(
      {
        error:
          "This company has already been claimed by another verified owner. Ask them to add your email to Team Access in Company Profile.",
      },
      { status: 409 },
    );
  }

  // 1. Direct claim using current signed-in email or matching corporate website domain
  if (action === "claim_direct") {
    const matchesEmail =
      primaryEmail === user.email || orgEmails.includes(user.email);
    const matchesDomain = doesEmailMatchWebsiteDomain(
      user.email,
      companyRow.website,
    );

    if (!matchesEmail && !matchesDomain) {
      return NextResponse.json(
        {
          error:
            "Your signed-in email does not match this company's registered email or corporate website domain. Use email code or website verification instead.",
        },
        { status: 403 },
      );
    }

    const claimRes = await finalizeCompanyClaim(supabase, {
      companyId,
      userId: user.id,
      userEmail: user.email,
      primaryCompanyEmail: primaryEmail,
      existingOrganizerEmails: orgEmails,
      method: matchesEmail ? "email_match" : "domain_match",
      verifiedDomain: siteDomain,
    });

    if (claimRes.conflict) {
      return NextResponse.json(
        { error: "This company was just claimed by another owner." },
        { status: 409 },
      );
    }

    const { company } = await resolveAuthorizedCompany(supabase, user, companyId);
    return NextResponse.json({
      success: true,
      message: `${companyRow.name} has been claimed and linked to your account.`,
      company,
    });
  }

  // 2. Send a 6-digit verification code to the company's email or @companywebsite email (with 60s cooldown)
  if (action === "send_email_code") {
    const rawTarget =
      typeof body.targetEmail === "string"
        ? body.targetEmail.trim().toLowerCase()
        : "";
    if (!rawTarget || !EMAIL_REGEX.test(rawTarget)) {
      return NextResponse.json(
        { error: "Please enter a valid company email address." },
        { status: 400 },
      );
    }

    const matchesPrimary = primaryEmail && rawTarget === primaryEmail;
    const matchesDomain = doesEmailMatchWebsiteDomain(
      rawTarget,
      companyRow.website,
    );

    if (!matchesPrimary && !matchesDomain) {
      return NextResponse.json(
        {
          error: siteDomain
            ? `Email must match the company's official email or use @${siteDomain} (public webmail domains cannot be used to verify website ownership).`
            : "Email must match the company's registered email address.",
        },
        { status: 400 },
      );
    }

    const emailDomain = rawTarget.split("@")[1];
    if (!matchesPrimary && !isCorporateEmailDomain(emailDomain)) {
      return NextResponse.json(
        { error: "Please use a corporate domain email address." },
        { status: 400 },
      );
    }

    // Per-company/per-user OTP cooldown check (60s)
    const { data: recentOtp } = await supabase
      .from("company_claim_verifications")
      .select("created_at")
      .eq("company_id", companyId)
      .eq("user_id", user.id)
      .eq("method", "company_email_otp")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (recentOtp?.created_at) {
      const elapsedSec = Math.floor(
        (Date.now() - new Date(recentOtp.created_at).getTime()) / 1000,
      );
      if (elapsedSec < OTP_COOLDOWN_SECONDS) {
        const waitSec = OTP_COOLDOWN_SECONDS - elapsedSec;
        return NextResponse.json(
          {
            error: `Please wait ${waitSec}s before requesting another verification code.`,
            retryAfterSeconds: waitSec,
          },
          { status: 429, headers: { "Retry-After": String(waitSec) } },
        );
      }
    }

    const code = generateSixDigitCode();
    const codeHash = await sha256Hex(`${companyId}:${user.id}:${code}`);
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    const { error: insertErr } = await supabase
      .from("company_claim_verifications")
      .insert({
        company_id: companyId,
        user_id: user.id,
        user_email: user.email,
        method: "company_email_otp",
        target_value: rawTarget,
        code_hash: codeHash,
        expires_at: expiresAt,
      });

    if (insertErr) {
      if (insertErr.code === "42P01") {
        return NextResponse.json(
          {
            error:
              "Verification table is missing. Please run company_management_portal_migration.sql in your Supabase SQL Editor.",
          },
          { status: 503 },
        );
      }
      return NextResponse.json(
        { error: "Failed to initialize email verification." },
        { status: 500 },
      );
    }

    try {
      await sendEmail({
        to: rawTarget,
        from:
          getEnv("SMTP_FROM") ||
          `"Techinika Companies" <no-reply@techinika.com>`,
        subject: `Verification code to claim ${companyRow.name} on Techinika`,
        html: `<div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #0f172a; line-height: 1.6;">
          <h2 style="margin-bottom: 8px;">Confirm Company Ownership</h2>
          <p>User <strong>${escapeHtml(user.email)}</strong> requested to claim <strong>${escapeHtml(companyRow.name)}</strong> on Techinika.</p>
          <div style="margin: 20px 0; padding: 16px 20px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; text-align: center;">
            <span style="font-size: 28px; font-weight: 800; letter-spacing: 6px; color: #0f172a;">${code}</span>
          </div>
          <p style="font-size: 13px; color: #475569;">This code expires in 15 minutes. If you did not request this, you can safely ignore this email.</p>
        </div>`,
        text: `Your Techinika verification code to claim ${companyRow.name} (requested by ${user.email}) is: ${code}. It expires in 15 minutes.`,
      });
    } catch {
      return NextResponse.json(
        {
          error:
            "Could not deliver verification email via comms worker. Please check email settings and try again.",
        },
        { status: 502 },
      );
    }

    return NextResponse.json({
      success: true,
      maskedTarget: maskEmail(rawTarget),
      expiresInMinutes: 15,
      cooldownSeconds: OTP_COOLDOWN_SECONDS,
    });
  }

  // 3. Verify 6-digit email code
  if (action === "verify_email_code") {
    const code = typeof body.code === "string" ? body.code.trim() : "";
    if (!/^\d{6}$/.test(code)) {
      return NextResponse.json(
        { error: "Enter the 6-digit verification code." },
        { status: 400 },
      );
    }

    const { data: challenge, error: chalErr } = await supabase
      .from("company_claim_verifications")
      .select("*")
      .eq("company_id", companyId)
      .eq("user_id", user.id)
      .eq("method", "company_email_otp")
      .is("verified_at", null)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (chalErr || !challenge) {
      return NextResponse.json(
        { error: "No active verification challenge found. Request a new code." },
        { status: 400 },
      );
    }

    if (new Date(challenge.expires_at).getTime() < Date.now()) {
      return NextResponse.json(
        { error: "Verification code has expired. Request a new code." },
        { status: 400 },
      );
    }

    if (Number(challenge.attempts || 0) >= 5) {
      return NextResponse.json(
        { error: "Too many incorrect attempts. Please request a new code." },
        { status: 429 },
      );
    }

    const expectedHash = await sha256Hex(`${companyId}:${user.id}:${code}`);
    if (challenge.code_hash !== expectedHash) {
      await supabase
        .from("company_claim_verifications")
        .update({ attempts: Number(challenge.attempts || 0) + 1 })
        .eq("id", challenge.id);

      return NextResponse.json(
        { error: "Invalid verification code." },
        { status: 400 },
      );
    }

    await supabase
      .from("company_claim_verifications")
      .update({ verified_at: new Date().toISOString() })
      .eq("id", challenge.id);

    const claimRes = await finalizeCompanyClaim(supabase, {
      companyId,
      userId: user.id,
      userEmail: user.email,
      primaryCompanyEmail: primaryEmail,
      existingOrganizerEmails: orgEmails,
      method: "company_email_otp",
      verifiedDomain: siteDomain,
      verifiedCompanyEmail: challenge.target_value,
    });

    if (claimRes.conflict) {
      return NextResponse.json(
        { error: "This company was just claimed by another owner." },
        { status: 409 },
      );
    }

    const { company } = await resolveAuthorizedCompany(supabase, user, companyId);
    return NextResponse.json({
      success: true,
      message: `${companyRow.name} verified and claimed!`,
      company,
    });
  }

  // 4. Initialize website verification (meta tag or DNS TXT)
  if (action === "init_website_verification") {
    const mode =
      body.mode === "website_dns" ? "website_dns" : "website_meta";
    if (!siteDomain || !companyRow.website) {
      return NextResponse.json(
        { error: "This company does not have a valid public website configured." },
        { status: 400 },
      );
    }

    const { data: existingTokenRow, error: tokErr } = await supabase
      .from("company_claim_verifications")
      .select("id, verification_token, expires_at")
      .eq("company_id", companyId)
      .eq("user_id", user.id)
      .eq("method", mode)
      .is("verified_at", null)
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (tokErr && tokErr.code === "42P01") {
      return NextResponse.json(
        {
          error:
            "Verification table is missing. Please run company_management_portal_migration.sql in your Supabase SQL Editor.",
        },
        { status: 503 },
      );
    }

    let token = existingTokenRow?.verification_token || "";
    if (!token) {
      token = generateVerificationToken();
      const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString();
      const { error: insertErr } = await supabase
        .from("company_claim_verifications")
        .insert({
          company_id: companyId,
          user_id: user.id,
          user_email: user.email,
          method: mode,
          target_value: siteDomain,
          verification_token: token,
          expires_at: expiresAt,
        });

      if (insertErr) {
        return NextResponse.json(
          { error: "Could not initialize website verification token." },
          { status: 500 },
        );
      }
    }

    return NextResponse.json({
      success: true,
      mode,
      domain: siteDomain,
      token,
      metaTag: `<meta name="techinika-site-verification" content="${token}" />`,
      dnsTxtValue: `techinika-site-verification=${token}`,
      wellKnownUrl: `https://${siteDomain}/.well-known/techinika-verification.txt`,
    });
  }

  // 5. Execute website verification check
  if (action === "verify_website") {
    const mode =
      body.mode === "website_dns" ? "website_dns" : "website_meta";

    if (!siteDomain || !companyRow.website) {
      return NextResponse.json(
        { error: "This company does not have a valid public website configured." },
        { status: 400 },
      );
    }

    const { data: challenge } = await supabase
      .from("company_claim_verifications")
      .select("*")
      .eq("company_id", companyId)
      .eq("user_id", user.id)
      .eq("method", mode)
      .is("verified_at", null)
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!challenge?.verification_token) {
      return NextResponse.json(
        { error: "Please generate a verification token first." },
        { status: 400 },
      );
    }

    const proof = await verifyWebsiteOwnershipProof(
      companyRow.website,
      challenge.verification_token,
      mode,
    );

    if (!proof.verified) {
      return NextResponse.json(
        { verified: false, error: proof.detail },
        { status: 422 },
      );
    }

    await supabase
      .from("company_claim_verifications")
      .update({ verified_at: new Date().toISOString() })
      .eq("id", challenge.id);

    const claimRes = await finalizeCompanyClaim(supabase, {
      companyId,
      userId: user.id,
      userEmail: user.email,
      primaryCompanyEmail: primaryEmail,
      existingOrganizerEmails: orgEmails,
      method: mode,
      verifiedDomain: siteDomain,
    });

    if (claimRes.conflict) {
      return NextResponse.json(
        { error: "This company was just claimed by another owner." },
        { status: 409 },
      );
    }

    const { company } = await resolveAuthorizedCompany(supabase, user, companyId);
    return NextResponse.json({
      success: true,
      verified: true,
      message: `${companyRow.name} verified via website ownership!`,
      company,
    });
  }

  return NextResponse.json({ error: "Unsupported claim action" }, { status: 400 });
}
