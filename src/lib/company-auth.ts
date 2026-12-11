import dns from "node:dns/promises";
import net from "node:net";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { NextRequest } from "next/server";
import { getEnv } from "@/lib/env";
import { EMAIL_REGEX, getEventAdminClient, UUID_REGEX } from "@/lib/event-service";
import { normalizeHttpUrl } from "@/lib/utils";

export const TECHINIKA_AUTH_STATUS_URL =
  getEnv("AUTH_STATUS_URL") || "https://auth.techinika.com/api/auth/status";

export const TECHINIKA_AUTH_PORTAL_URL =
  getEnv("AUTH_PORTAL_URL") || "https://auth.techinika.com";

export function buildTechinikaAuthRedirectUrl(returnUrl?: string): string {
  try {
    const target = new URL(TECHINIKA_AUTH_PORTAL_URL);
    if (returnUrl) {
      target.searchParams.set("redirect", returnUrl);
    }
    return target.toString();
  } catch {
    return "https://auth.techinika.com";
  }
}

export interface AuthStatusUser {
  id: string;
  email: string;
  aud?: string;
  role?: string;
  user_metadata?: {
    name?: string;
    username?: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface AuthStatusPayload {
  authenticated: boolean;
  user: AuthStatusUser | null;
  role: string | null;
  isAdmin?: boolean;
  isActive?: boolean;
  name?: string | null;
  profilePicture?: string | null;
}

export interface AuthenticatedPortalUser {
  id: string;
  email: string;
  name: string;
  role: string | null;
  isAdmin: boolean;
  isActive: boolean;
  profilePicture: string | null;
}

const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "yahoo.co.uk",
  "yahoo.fr",
  "ymail.com",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "msn.com",
  "icloud.com",
  "me.com",
  "mac.com",
  "proton.me",
  "protonmail.com",
  "pm.me",
  "aol.com",
  "zoho.com",
  "yandex.com",
  "yandex.ru",
  "gmx.com",
  "gmx.net",
  "mail.com",
  "tutanota.com",
  "tuta.io",
]);

export function normalizeEmailList(input: unknown, maxItems = 50): string[] {
  const rawList: string[] = Array.isArray(input)
    ? input.filter((v): v is string => typeof v === "string")
    : typeof input === "string"
      ? input.split(/[\n,;]+/)
      : [];

  const seen = new Set<string>();
  const normalized: string[] = [];

  for (const item of rawList) {
    const clean = item.trim().toLowerCase();
    if (!clean || !EMAIL_REGEX.test(clean)) continue;
    if (seen.has(clean)) continue;
    seen.add(clean);
    normalized.push(clean);
    if (normalized.length >= maxItems) break;
  }

  return normalized;
}

export function extractEmailDomain(email?: string | null): string | null {
  if (!email || typeof email !== "string") return null;
  const trimmed = email.trim().toLowerCase();
  const atIndex = trimmed.lastIndexOf("@");
  if (atIndex <= 0 || atIndex === trimmed.length - 1) return null;
  const domain = trimmed.slice(atIndex + 1).replace(/\.+$/, "");
  if (!domain || !domain.includes(".") || /\s/.test(domain)) return null;
  return domain;
}

export function extractWebsiteDomain(websiteUrl?: string | null): string | null {
  if (!websiteUrl || typeof websiteUrl !== "string") return null;
  const normalized = normalizeHttpUrl(websiteUrl);
  if (!normalized) return null;
  try {
    const parsed = new URL(normalized);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "").replace(/\.+$/, "");
    if (!host || !host.includes(".") || net.isIP(host) !== 0) return null;
    return host;
  } catch {
    return null;
  }
}

export function isCorporateEmailDomain(domain?: string | null): boolean {
  if (!domain) return false;
  const clean = domain.trim().toLowerCase();
  if (!clean.includes(".")) return false;
  return !FREE_EMAIL_DOMAINS.has(clean);
}

export function doesEmailMatchWebsiteDomain(
  email?: string | null,
  websiteUrl?: string | null,
): boolean {
  const emailDomain = extractEmailDomain(email);
  const siteDomain = extractWebsiteDomain(websiteUrl);
  if (!emailDomain || !siteDomain) return false;
  if (!isCorporateEmailDomain(emailDomain)) return false;
  return emailDomain === siteDomain || emailDomain.endsWith(`.${siteDomain}`);
}

export function maskEmail(email?: string | null): string | null {
  if (!email || typeof email !== "string") return null;
  const trimmed = email.trim().toLowerCase();
  const [local, domain] = trimmed.split("@");
  if (!local || !domain) return null;
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***@${domain}`;
}

export function isSameOriginRequest(request: NextRequest): boolean {
  const forwardedHost = request.headers.get("x-forwarded-host");
  const host = (forwardedHost || request.headers.get("host") || "")
    .split(",")[0]
    .trim();

  const origin = request.headers.get("origin");
  if (origin) {
    if (!host) return false;
    try {
      const parsedOrigin = new URL(origin);
      return parsedOrigin.host.toLowerCase() === host.toLowerCase();
    } catch {
      return false;
    }
  }

  const referer = request.headers.get("referer");
  if (referer && host) {
    try {
      const parsedReferer = new URL(referer);
      if (parsedReferer.host.toLowerCase() === host.toLowerCase()) {
        return true;
      }
    } catch {
      return false;
    }
  }

  return request.headers.get("x-requested-with") === "XMLHttpRequest";
}

export async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function generateSixDigitCode(): string {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(100000 + (arr[0] % 900000));
}

export function generateVerificationToken(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function normalizePortalUserFromStatus(
  data: AuthStatusPayload | null | undefined,
): AuthenticatedPortalUser | null {
  if (!data || data.authenticated !== true || !data.user) return null;
  const id = typeof data.user.id === "string" ? data.user.id.trim() : "";
  const email =
    typeof data.user.email === "string"
      ? data.user.email.trim().toLowerCase()
      : "";
  if (!UUID_REGEX.test(id) || !EMAIL_REGEX.test(email)) {
    return null;
  }
  const isActive = data.isActive !== false;
  if (!isActive) {
    return null;
  }
  const metaName =
    typeof data.user.user_metadata?.name === "string"
      ? data.user.user_metadata.name
      : "";
  const name =
    (typeof data.name === "string" && data.name.trim()) ||
    metaName.trim() ||
    email.split("@")[0];

  return {
    id,
    email,
    name,
    role: typeof data.role === "string" ? data.role : null,
    isAdmin: Boolean(data.isAdmin),
    isActive,
    profilePicture:
      typeof data.profilePicture === "string" ? data.profilePicture : null,
  };
}

export async function authenticateCompanyPortalRequest(
  request: NextRequest,
): Promise<AuthenticatedPortalUser | null> {
  const incomingCookie = request.headers.get("cookie") || "";
  const incomingAuth = request.headers.get("authorization") || "";

  if (incomingCookie || incomingAuth) {
    try {
      const headers: Record<string, string> = {
        Accept: "application/json",
      };
      if (incomingCookie) headers["Cookie"] = incomingCookie;
      if (incomingAuth) headers["Authorization"] = incomingAuth;

      const res = await fetch(TECHINIKA_AUTH_STATUS_URL, {
        method: "GET",
        headers,
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });

      if (res.ok) {
        const payload = (await res.json().catch(() => null)) as
          | AuthStatusPayload
          | null;
        const verified = normalizePortalUserFromStatus(payload);
        if (verified) return verified;
      }
    } catch (err) {
      console.warn("auth.techinika.com status check failed:", err);
    }
  }

  // Fallback: if caller sent a valid Supabase Bearer JWT issued by the shared project
  if (incomingAuth.toLowerCase().startsWith("bearer ")) {
    const jwt = incomingAuth.slice(7).trim();
    const supabase = getEventAdminClient();
    if (jwt && supabase) {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser(jwt);
      if (!error && user?.id && user?.email) {
        return {
          id: user.id,
          email: user.email.trim().toLowerCase(),
          name:
            (typeof user.user_metadata?.name === "string" &&
              user.user_metadata.name.trim()) ||
            user.email.split("@")[0],
          role: user.role ?? null,
          isAdmin: false,
          isActive: true,
          profilePicture: null,
        };
      }
    }
  }

  return null;
}

export interface ClaimedCompanyRecord {
  id: string;
  created_at: string;
  lang: string;
  name: string;
  slug: string;
  country: string | null;
  industry: string | null;
  location: string | null;
  description: string | null;
  website: string | null;
  email: string | null;
  logo_url: string | null;
  image_ref: string | null;
  image?: { id: string; url: string; name?: string | null } | null;
  roles: string[];
  tags: string | null;
  learn_more_links: string[];
  status: string;
  is_active: boolean;
  is_featured: boolean;
  momo_pay_code: string | null;
  momo_pay_name: string | null;
  organizer_emails: string[];
  claimed_by_user_id: string | null;
  claimed_at: string | null;
  verification_method: string | null;
  verified_domain: string | null;
}

const FULL_COMPANY_SELECT = `
  id,
  created_at,
  lang,
  name,
  slug,
  country,
  industry,
  location,
  description,
  website,
  email,
  logo_url,
  image_ref,
  image:assets!image_ref(id, name, url),
  roles,
  tags,
  learn_more_links,
  status,
  is_active,
  is_featured,
  momo_pay_code,
  momo_pay_name,
  organizer_emails,
  claimed_by_user_id,
  claimed_at,
  verification_method,
  verified_domain
`;

const FALLBACK_COMPANY_SELECT = `
  id,
  created_at,
  lang,
  name,
  slug,
  country,
  industry,
  location,
  description,
  website,
  email,
  logo_url,
  image_ref,
  image:assets!image_ref(id, name, url),
  roles,
  tags,
  learn_more_links,
  status,
  is_active,
  is_featured,
  momo_pay_code,
  momo_pay_name,
  organizer_emails
`;

function mapCompanyRecord(row: Record<string, unknown>): ClaimedCompanyRecord {
  const imageVal = Array.isArray(row.image) ? row.image[0] : row.image;
  return {
    id: String(row.id),
    created_at: String(row.created_at || ""),
    lang: typeof row.lang === "string" ? row.lang : "en",
    name: String(row.name || ""),
    slug: String(row.slug || ""),
    country: typeof row.country === "string" ? row.country : null,
    industry: typeof row.industry === "string" ? row.industry : null,
    location: typeof row.location === "string" ? row.location : null,
    description: typeof row.description === "string" ? row.description : null,
    website: typeof row.website === "string" ? row.website : null,
    email: typeof row.email === "string" ? row.email.trim().toLowerCase() : null,
    logo_url: typeof row.logo_url === "string" ? row.logo_url : null,
    image_ref: typeof row.image_ref === "string" ? row.image_ref : null,
    image:
      imageVal && typeof imageVal === "object"
        ? {
            id: String((imageVal as Record<string, unknown>).id || ""),
            url: String((imageVal as Record<string, unknown>).url || ""),
            name:
              typeof (imageVal as Record<string, unknown>).name === "string"
                ? ((imageVal as Record<string, unknown>).name as string)
                : null,
          }
        : null,
    roles: Array.isArray(row.roles)
      ? row.roles.filter((r): r is string => typeof r === "string")
      : [],
    tags: typeof row.tags === "string" ? row.tags : null,
    learn_more_links: Array.isArray(row.learn_more_links)
      ? row.learn_more_links.filter((l): l is string => typeof l === "string")
      : [],
    status: typeof row.status === "string" ? row.status : "published",
    is_active: row.is_active !== false,
    is_featured: Boolean(row.is_featured),
    momo_pay_code:
      typeof row.momo_pay_code === "string" ? row.momo_pay_code : null,
    momo_pay_name:
      typeof row.momo_pay_name === "string" ? row.momo_pay_name : null,
    organizer_emails: normalizeEmailList(row.organizer_emails),
    claimed_by_user_id:
      typeof row.claimed_by_user_id === "string"
        ? row.claimed_by_user_id
        : null,
    claimed_at:
      typeof row.claimed_at === "string" ? row.claimed_at : null,
    verification_method:
      typeof row.verification_method === "string"
        ? row.verification_method
        : null,
    verified_domain:
      typeof row.verified_domain === "string" ? row.verified_domain : null,
  };
}

export async function resolveUserClaimedCompanies(
  supabase: SupabaseClient,
  user: AuthenticatedPortalUser,
): Promise<ClaimedCompanyRecord[]> {
  const authorizedIds = new Set<string>();

  // 1. Check user_company membership table (gracefully skip if not created yet)
  const { data: membershipRows, error: memErr } = await supabase
    .from("user_company")
    .select("company_id")
    .eq("user_id", user.id);

  if (!memErr && Array.isArray(membershipRows)) {
    for (const row of membershipRows) {
      if (typeof row.company_id === "string" && UUID_REGEX.test(row.company_id)) {
        authorizedIds.add(row.company_id);
      }
    }
  }

  // 2. Load companies and strictly match ONLY companies claimed by this user OR
  //    companies where user's email is an authorized team organizer / owner email.
  let rows: Record<string, unknown>[] = [];
  const { data: fullRows, error: fullErr } = await supabase
    .from("featured_startups")
    .select(FULL_COMPANY_SELECT)
    .order("name", { ascending: true });

  if (!fullErr && fullRows) {
    rows = fullRows as Record<string, unknown>[];
  } else {
    const { data: basicRows } = await supabase
      .from("featured_startups")
      .select(FALLBACK_COMPANY_SELECT)
      .order("name", { ascending: true });
    rows = (basicRows ?? []) as Record<string, unknown>[];
  }

  const result: ClaimedCompanyRecord[] = [];
  for (const row of rows) {
    const mapped = mapCompanyRecord(row);
    const matchesUserId = mapped.claimed_by_user_id === user.id;
    const matchesMembership = authorizedIds.has(mapped.id);
    const matchesTeamInvite = mapped.organizer_emails.includes(user.email);
    // Primary email grants access if claimed by this user or not yet claimed by someone else
    const matchesPrimaryEmail =
      mapped.email === user.email &&
      (!mapped.claimed_by_user_id || mapped.claimed_by_user_id === user.id);

    if (matchesMembership || matchesUserId || matchesTeamInvite || matchesPrimaryEmail) {
      result.push(mapped);
    }
  }

  return result;
}

export async function resolveAuthorizedCompany(
  supabase: SupabaseClient,
  user: AuthenticatedPortalUser,
  requestedCompanyId?: string | null,
): Promise<{
  company: ClaimedCompanyRecord | null;
  companies: ClaimedCompanyRecord[];
  forbidden: boolean;
}> {
  const companies = await resolveUserClaimedCompanies(supabase, user);

  if (requestedCompanyId) {
    if (!UUID_REGEX.test(requestedCompanyId)) {
      return { company: null, companies, forbidden: true };
    }
    const found = companies.find((c) => c.id === requestedCompanyId) ?? null;
    if (!found) {
      return { company: null, companies, forbidden: true };
    }
    return { company: found, companies, forbidden: false };
  }

  return {
    company: companies[0] ?? null,
    companies,
    forbidden: false,
  };
}

function isPrivateOrReservedIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split(".").map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    if (
      lower === "::1" ||
      lower === "::" ||
      lower.startsWith("fe80:") ||
      lower.startsWith("fc") ||
      lower.startsWith("fd") ||
      lower.startsWith("ff")
    ) {
      return true;
    }
    if (lower.startsWith("::ffff:")) {
      const mappedV4 = lower.slice(7);
      return isPrivateOrReservedIp(mappedV4);
    }
    return false;
  }
  return true;
}

export async function verifyWebsiteOwnershipProof(
  websiteUrl: string,
  expectedToken: string,
  mode: "website_meta" | "website_dns",
): Promise<{ verified: boolean; detail: string }> {
  const domain = extractWebsiteDomain(websiteUrl);
  if (!domain) {
    return {
      verified: false,
      detail: "Company does not have a valid public website domain configured.",
    };
  }

  if (mode === "website_dns") {
    try {
      const txtRecords = await dns.resolveTxt(domain);
      const expectedValue = `techinika-site-verification=${expectedToken}`;
      const found = txtRecords.some((chunks) => {
        const joined = chunks.join("").trim();
        return joined === expectedValue || joined === expectedToken;
      });
      return found
        ? { verified: true, detail: `Verified DNS TXT record on ${domain}` }
        : {
            verified: false,
            detail: `DNS TXT record "techinika-site-verification=${expectedToken}" was not found on ${domain} yet. DNS changes can take a few minutes to propagate.`,
          };
    } catch {
      return {
        verified: false,
        detail: `Could not resolve DNS TXT records for ${domain}.`,
      };
    }
  }

  // mode === "website_meta" (SSRF-hardened lookup + HTML meta/well-known check)
  try {
    const addresses = await dns.lookup(domain, { all: true });
    if (!addresses || addresses.length === 0) {
      return { verified: false, detail: `Domain ${domain} did not resolve.` };
    }
    for (const entry of addresses) {
      if (isPrivateOrReservedIp(entry.address)) {
        return {
          verified: false,
          detail: "Website resolves to a restricted network address.",
        };
      }
    }

    const normalizedUrl = normalizeHttpUrl(websiteUrl) || `https://${domain}/`;
    const homeUrl = new URL(normalizedUrl);
    const targets = [
      `${homeUrl.origin}/`,
      `${homeUrl.origin}/.well-known/techinika-verification.txt`,
    ];

    for (const targetUrl of targets) {
      try {
        const res = await fetch(targetUrl, {
          method: "GET",
          redirect: "manual",
          headers: {
            "User-Agent": "TechinikaCompanyVerifier/1.0",
            Accept: "text/html,text/plain;q=0.9",
          },
          signal: AbortSignal.timeout(8000),
        });

        // Follow at most one same-domain HTTPS redirect if needed
        let activeRes = res;
        if (
          res.status >= 300 &&
          res.status < 400 &&
          res.headers.get("location")
        ) {
          const nextLoc = new URL(res.headers.get("location")!, targetUrl);
          const nextHost = nextLoc.hostname.toLowerCase().replace(/^www\./, "");
          if (
            (nextLoc.protocol === "https:" || nextLoc.protocol === "http:") &&
            (nextHost === domain || nextHost.endsWith(`.${domain}`))
          ) {
            activeRes = await fetch(nextLoc.toString(), {
              method: "GET",
              redirect: "manual",
              headers: {
                "User-Agent": "TechinikaCompanyVerifier/1.0",
                Accept: "text/html,text/plain;q=0.9",
              },
              signal: AbortSignal.timeout(8000),
            });
          }
        }

        if (!activeRes.ok) continue;
        const rawText = (await activeRes.text()).slice(0, 262144);
        if (
          rawText.includes(expectedToken) &&
          (targetUrl.endsWith(".txt") ||
            /name=["']techinika-site-verification["']/i.test(rawText))
        ) {
          return {
            verified: true,
            detail: `Verified verification token on ${homeUrl.origin}`,
          };
        }
      } catch {
        // Try next candidate target
      }
    }

    return {
      verified: false,
      detail: `Could not find <meta name="techinika-site-verification" content="${expectedToken}" /> on ${homeUrl.origin}.`,
    };
  } catch {
    return {
      verified: false,
      detail: `Unable to verify website ${domain}.`,
    };
  }
}
