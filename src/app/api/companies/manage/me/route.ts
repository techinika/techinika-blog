import { NextRequest, NextResponse } from "next/server";
import { getEventAdminClient } from "@/lib/event-service";
import {
  authenticateCompanyPortalRequest,
  doesEmailMatchWebsiteDomain,
  extractWebsiteDomain,
  maskEmail,
  normalizeEmailList,
  resolveAuthorizedCompany,
} from "@/lib/company-auth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const user = await authenticateCompanyPortalRequest(request);
  if (!user) {
    return NextResponse.json(
      { authenticated: false, error: "Authentication required at auth.techinika.com" },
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

  const requestedCompanyId =
    request.nextUrl.searchParams.get("companyId")?.trim() || null;

  const { company, companies, forbidden } = await resolveAuthorizedCompany(
    supabase,
    user,
    requestedCompanyId,
  );

  if (forbidden) {
    return NextResponse.json(
      {
        error: "You are not authorized to access that company.",
        authenticated: true,
        user,
      },
      { status: 403 },
    );
  }

  if (company) {
    return NextResponse.json({
      authenticated: true,
      user,
      needsClaim: false,
      company,
      companies: companies.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        is_active: c.is_active,
      })),
    });
  }

  // User has no claimed company yet — return public-safe claim candidates
  const rawQ = (request.nextUrl.searchParams.get("q") || "").trim();
  const safeQ = rawQ.replace(/[,()%*\\]/g, " ").trim();

  let candidates: Array<{
    id: string;
    name: string;
    slug: string;
    website?: string | null;
    email?: string | null;
    logo_url?: string | null;
    industry?: string | null;
    country?: string | null;
    organizer_emails?: unknown;
    claimed_by_user_id?: string | null;
    image?: { url?: string | null } | Array<{ url?: string | null }> | null;
  }> = [];

  let fullQuery = supabase
    .from("featured_startups")
    .select(
      "id, name, slug, website, email, logo_url, industry, country, organizer_emails, claimed_by_user_id, image:assets!image_ref(url)",
    )
    .order("name", { ascending: true })
    .limit(30);

  if (safeQ) {
    fullQuery = fullQuery.or(
      `name.ilike.%${safeQ}%,website.ilike.%${safeQ}%,industry.ilike.%${safeQ}%`,
    );
  }

  const { data: fullList, error: listErr } = await fullQuery;

  if (!listErr && fullList) {
    candidates = fullList as typeof candidates;
  } else {
    let fallbackQuery = supabase
      .from("featured_startups")
      .select(
        "id, name, slug, website, email, logo_url, industry, country, organizer_emails, image:assets!image_ref(url)",
      )
      .order("name", { ascending: true })
      .limit(30);

    if (safeQ) {
      fallbackQuery = fallbackQuery.or(
        `name.ilike.%${safeQ}%,website.ilike.%${safeQ}%,industry.ilike.%${safeQ}%`,
      );
    }

    const { data: fallbackList } = await fallbackQuery;
    candidates = (fallbackList ?? []) as typeof candidates;
  }

  const filtered = candidates
    .map((row) => {
      const imgObj = Array.isArray(row.image) ? row.image[0] : row.image;
      const siteDomain = extractWebsiteDomain(row.website);
      const primaryEmail = (row.email || "").trim().toLowerCase();
      const orgEmails = normalizeEmailList(row.organizer_emails);
      const isClaimed = Boolean(
        row.claimed_by_user_id && row.claimed_by_user_id !== user.id,
      );

      const canInstantMatchEmail =
        !isClaimed &&
        (primaryEmail === user.email || orgEmails.includes(user.email));
      const canInstantMatchDomain =
        !isClaimed && doesEmailMatchWebsiteDomain(user.email, row.website);

      return {
        id: row.id,
        name: row.name,
        slug: row.slug,
        website: row.website || null,
        websiteDomain: siteDomain,
        logoUrl: imgObj?.url || row.logo_url || null,
        industry: row.industry || null,
        country: row.country || null,
        isClaimed,
        maskedEmail: maskEmail(primaryEmail),
        canInstantMatchEmail,
        canInstantMatchDomain,
      };
    });

  return NextResponse.json({
    authenticated: true,
    user,
    needsClaim: true,
    company: null,
    companies: [],
    claimableCompanies: filtered,
  });
}
