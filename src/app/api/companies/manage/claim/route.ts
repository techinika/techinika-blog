import { NextRequest, NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { escapeHtml, sendEmail } from "@/lib/email";
import { getEnv } from "@/lib/env";
import { EMAIL_REGEX, getEventAdminClient, UUID_REGEX } from "@/lib/event-service";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  authenticateCompanyPortalRequest,
  doesEmailMatchWebsiteDomain,
  extractWebsiteDomain,
  generateSixDigitCode,
  generateVerificationToken,
  isCorporateEmailDomain,
  isSameOriginRequest,
  maskEmail,
  normalizeEmailList,
  resolveAuthorizedCompany,
  sha256Hex,
  verifyWebsiteOwnershipProof,
} from "@/lib/company-auth";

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
) {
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
    updated_at: nowIso,
  };

  const { error: updateErr } = await supabase
    .from("featured_startups")
    .update(updatePayload)
    .eq("id", params.companyId);

  if (updateErr) {
    // Graceful fallback if claiming columns haven't been migrated yet
    if (updateErr.code === "42703") {
      await supabase
        .from("featured_startups")
        .update({ organizer_emails: Array.from(nextOrgEmails) })
        .eq("id", params.companyId);
    } else {
      throw new Error("Failed to save company claim record");
    }
  }

  // Upsert user_company link (ignore gracefully if table is not created yet)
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
    // Fallback without updated_at / user_email in case legacy user_company schema has fewer columns
    await supabase
      .from("user_company")
      .upsert(
        {
          user_id: params.userId,
          company_id: params.companyId,
          role: "owner",
        },
        { onConflict: "user_id,company_id" },
      );
  }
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
  const companyId =
    typeof body.companyId === "string" ? body.companyId.trim() : "";

  if (!companyId || !UUID_REGEX.test(companyId)) {
    return NextResponse.json(
      { error: "Valid company ID is required" },
      { status: 400 },
    );
  }

  // Enforce one company per user unless already linked to this company
  const { companies: existingCompanies } = await resolveAuthorizedCompany(
    supabase,
    user,
  );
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

    await finalizeCompanyClaim(supabase, {
      companyId,
      userId: user.id,
      userEmail: user.email,
      primaryCompanyEmail: primaryEmail,
      existingOrganizerEmails: orgEmails,
      method: matchesEmail ? "email_match" : "domain_match",
      verifiedDomain: siteDomain,
    });

    const { company } = await resolveAuthorizedCompany(supabase, user, companyId);
    return NextResponse.json({
      success: true,
      message: `${companyRow.name} has been claimed and linked to your account.`,
      company,
    });
  }

  // 2. Send a 6-digit verification code to the company's email or @companywebsite email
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
        { error: "Could not deliver verification email. Please check email settings and try again." },
        { status: 502 },
      );
    }

    return NextResponse.json({
      success: true,
      maskedTarget: maskEmail(rawTarget),
      expiresInMinutes: 15,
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

    await finalizeCompanyClaim(supabase, {
      companyId,
      userId: user.id,
      userEmail: user.email,
      primaryCompanyEmail: primaryEmail,
      existingOrganizerEmails: orgEmails,
      method: "company_email_otp",
      verifiedDomain: siteDomain,
      verifiedCompanyEmail: challenge.target_value,
    });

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

    await finalizeCompanyClaim(supabase, {
      companyId,
      userId: user.id,
      userEmail: user.email,
      primaryCompanyEmail: primaryEmail,
      existingOrganizerEmails: orgEmails,
      method: mode,
      verifiedDomain: siteDomain,
    });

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
