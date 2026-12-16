import crypto from "node:crypto";
import dns from "node:dns/promises";
import net from "node:net";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { NextRequest, NextResponse } from "next/server";
import { getEnv } from "@/lib/env";
import { EMAIL_REGEX, getEventAdminClient, UUID_REGEX } from "@/lib/event-service";
import { sanitizeHtml } from "@/lib/sanitize";
import { normalizeHttpUrl } from "@/lib/utils";

export const TECHINIKA_AUTH_STATUS_URL =
  getEnv("AUTH_STATUS_URL") || "https://auth.techinika.com/api/auth/status";

export const TECHINIKA_AUTH_PORTAL_URL =
  getEnv("AUTH_PORTAL_URL") || "https://auth.techinika.com";

export const PORTAL_SESSION_COOKIE_NAME = "techinika_portal_session";
const PORTAL_SESSION_TTL_MS = 5 * 60 * 1000;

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

export type CompanyMemberRole = "owner" | "editor";

export interface TeamMemberEntry {
  email: string;
  role: CompanyMemberRole;
  userId: string | null;
  isPrimaryOwner: boolean;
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

function getPortalSessionSigningKey(): Buffer {
  const configured =
    getEnv("PORTAL_SESSION_SECRET") ||
    getEnv("EVENT_TOKEN_SECRET") ||
    getEnv("WORKER_API_KEY");
  if (configured) {
    return crypto.createHash("sha256").update(configured).digest();
  }
  const g = globalThis as unknown as {
    __techinikaPortalSessionKey?: Buffer;
  };
  if (!g.__techinikaPortalSessionKey) {
    g.__techinikaPortalSessionKey = crypto.randomBytes(32);
  }
  return g.__techinikaPortalSessionKey;
}

function getUpstreamCookieFingerprint(request: NextRequest): string {
  const rawCookies = request.headers.get("cookie") || "";
  if (!rawCookies) return "none";
  const parts = rawCookies
    .split(";")
    .map((c) => c.trim())
    .filter((c) => c && !c.startsWith(`${PORTAL_SESSION_COOKIE_NAME}=`));
  const normalized = parts.sort().join(";");
  return crypto
    .createHash("sha256")
    .update(normalized)
    .digest("hex")
    .slice(0, 16);
}

interface SignedPortalSessionPayload {
  user: AuthenticatedPortalUser;
  fp: string;
  exp: number;
}

export function createSignedPortalSessionToken(
  user: AuthenticatedPortalUser,
  request: NextRequest,
): string {
  const payload: SignedPortalSessionPayload = {
    user,
    fp: getUpstreamCookieFingerprint(request),
    exp: Date.now() + PORTAL_SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getPortalSessionSigningKey())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyPortalSessionCookie(
  request: NextRequest,
): AuthenticatedPortalUser | null {
  const raw = request.cookies.get(PORTAL_SESSION_COOKIE_NAME)?.value;
  if (!raw) return null;
  const dotIdx = raw.indexOf(".");
  if (dotIdx <= 0) return null;
  const encoded = raw.slice(0, dotIdx);
  const sig = raw.slice(dotIdx + 1);
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getPortalSessionSigningKey())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as SignedPortalSessionPayload;
    if (!parsed || typeof parsed.exp !== "number" || parsed.exp < Date.now()) {
      return null;
    }
    if (parsed.fp !== getUpstreamCookieFingerprint(request)) {
      return null;
    }
    if (
      !parsed.user ||
      !UUID_REGEX.test(parsed.user.id || "") ||
      !EMAIL_REGEX.test(parsed.user.email || "") ||
      parsed.user.isActive === false
    ) {
      return null;
    }
    return parsed.user;
  } catch {
    return null;
  }
}

function shouldUseSecurePartitionedCookie(request: NextRequest): boolean {
  const proto =
    request.headers.get("x-forwarded-proto") ||
    request.nextUrl.protocol.replace(":", "");
  return proto === "https";
}

export function attachPortalSessionCookie(
  response: NextResponse,
  user: AuthenticatedPortalUser,
  request: NextRequest,
): NextResponse {
  const token = createSignedPortalSessionToken(user, request);
  const secure = shouldUseSecurePartitionedCookie(request);
  const maxAge = Math.floor(PORTAL_SESSION_TTL_MS / 1000);
  const parts = [
    `${PORTAL_SESSION_COOKIE_NAME}=${token}`,
    "Path=/",
    "HttpOnly",
    `Max-Age=${maxAge}`,
    secure ? "SameSite=None" : "SameSite=Lax",
  ];
  if (secure) {
    parts.push("Secure", "Partitioned");
  }
  response.headers.append("Set-Cookie", parts.join("; "));
  return response;
}

export function clearPortalSessionCookie(
  response: NextResponse,
  request: NextRequest,
): NextResponse {
  const secure = shouldUseSecurePartitionedCookie(request);
  const parts = [
    `${PORTAL_SESSION_COOKIE_NAME}=`,
    "Path=/",
    "HttpOnly",
    "Max-Age=0",
    secure ? "SameSite=None" : "SameSite=Lax",
  ];
  if (secure) {
    parts.push("Secure", "Partitioned");
  }
  response.headers.append("Set-Cookie", parts.join("; "));
  return response;
}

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

export function sanitizeRichHtmlServer(
  raw: string,
  maxLength = 50000,
): string {
  if (!raw || typeof raw !== "string") return "";
  const trimmed = raw.trim().slice(0, maxLength);
  if (!trimmed) return "";
  return sanitizeHtml(trimmed).slice(0, maxLength);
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
  options?: { skipCache?: boolean },
): Promise<AuthenticatedPortalUser | null> {
  if (!options?.skipCache) {
    const cached = verifyPortalSessionCookie(request);
    if (cached) return cached;
  }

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
  currentUserRole: CompanyMemberRole;
  teamMembers?: TeamMemberEntry[];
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

function mapCompanyRecord(
  row: Record<string, unknown>,
  currentUserRole: CompanyMemberRole = "editor",
): ClaimedCompanyRecord {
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
    currentUserRole,
  };
}

async function fetchTargetedStartupRows(
  supabase: SupabaseClient,
  selectStr: string,
  user: AuthenticatedPortalUser,
  membershipIds: string[],
  includeClaimedByFilter: boolean,
): Promise<{ rows: Record<string, unknown>[]; missingClaimColumns: boolean }> {
  const queries: Array<Promise<{ data: unknown[] | null; error: { code?: string } | null }>> = [];

  if (membershipIds.length > 0) {
    queries.push(
      Promise.resolve(
        supabase
          .from("featured_startups")
          .select(selectStr)
          .in("id", membershipIds),
      ).then((r) => ({ data: r.data as unknown[] | null, error: r.error })),
    );
  }

  if (includeClaimedByFilter) {
    queries.push(
      Promise.resolve(
        supabase
          .from("featured_startups")
          .select(selectStr)
          .eq("claimed_by_user_id", user.id),
      ).then((r) => ({ data: r.data as unknown[] | null, error: r.error })),
    );
  }

  queries.push(
    Promise.resolve(
      supabase
        .from("featured_startups")
        .select(selectStr)
        .contains("organizer_emails", [user.email]),
    ).then((r) => ({ data: r.data as unknown[] | null, error: r.error })),
  );

  queries.push(
    Promise.resolve(
      supabase
        .from("featured_startups")
        .select(selectStr)
        .ilike("email", user.email),
    ).then((r) => ({ data: r.data as unknown[] | null, error: r.error })),
  );

  const results = await Promise.all(queries);
  const missingClaimColumns = results.some((r) => r.error?.code === "42703");
  if (missingClaimColumns) {
    return { rows: [], missingClaimColumns: true };
  }

  const byId = new Map<string, Record<string, unknown>>();
  for (const res of results) {
    for (const item of res.data ?? []) {
      const rec = item as Record<string, unknown>;
      if (rec?.id) {
        byId.set(String(rec.id), rec);
      }
    }
  }

  return { rows: Array.from(byId.values()), missingClaimColumns: false };
}

export async function resolveUserClaimedCompanies(
  supabase: SupabaseClient,
  user: AuthenticatedPortalUser,
): Promise<ClaimedCompanyRecord[]> {
  const authorizedIds: string[] = [];
  const roleByCompanyId = new Map<string, CompanyMemberRole>();

  // 1. Check user_company membership table (gracefully skip if not created yet)
  const { data: membershipRows, error: memErr } = await supabase
    .from("user_company")
    .select("company_id, role")
    .eq("user_id", user.id);

  if (!memErr && Array.isArray(membershipRows)) {
    for (const row of membershipRows) {
      if (typeof row.company_id === "string" && UUID_REGEX.test(row.company_id)) {
        authorizedIds.push(row.company_id);
        roleByCompanyId.set(
          row.company_id,
          row.role === "owner" ? "owner" : "editor",
        );
      }
    }
  }

  // 2. Targeted indexed queries on featured_startups (avoids full-table scan)
  let rows: Record<string, unknown>[] = [];
  const fullAttempt = await fetchTargetedStartupRows(
    supabase,
    FULL_COMPANY_SELECT,
    user,
    authorizedIds,
    true,
  );

  if (!fullAttempt.missingClaimColumns) {
    rows = fullAttempt.rows;
  } else {
    const basicAttempt = await fetchTargetedStartupRows(
      supabase,
      FALLBACK_COMPANY_SELECT,
      user,
      authorizedIds,
      false,
    );
    rows = basicAttempt.rows;
  }

  rows.sort((a, b) =>
    String(a.name || "").localeCompare(String(b.name || "")),
  );

  const authorizedSet = new Set(authorizedIds);
  const result: ClaimedCompanyRecord[] = [];
  for (const row of rows) {
    const base = mapCompanyRecord(row);
    const matchesUserId = base.claimed_by_user_id === user.id;
    const matchesMembership = authorizedSet.has(base.id);
    const matchesTeamInvite = base.organizer_emails.includes(user.email);
    const matchesPrimaryEmail =
      base.email === user.email &&
      (!base.claimed_by_user_id || base.claimed_by_user_id === user.id);

    if (matchesMembership || matchesUserId || matchesTeamInvite || matchesPrimaryEmail) {
      const memRole = roleByCompanyId.get(base.id);
      const effectiveRole: CompanyMemberRole =
        matchesUserId ||
        memRole === "owner" ||
        (!base.claimed_by_user_id && matchesPrimaryEmail)
          ? "owner"
          : "editor";

      result.push({
        ...base,
        currentUserRole: effectiveRole,
      });
    }
  }

  return result;
}

export async function getCompanyTeamMembers(
  supabase: SupabaseClient,
  company: ClaimedCompanyRecord,
): Promise<TeamMemberEntry[]> {
  const { data: rows, error } = await supabase
    .from("user_company")
    .select("user_id, user_email, role")
    .eq("company_id", company.id);

  const byEmail = new Map<string, TeamMemberEntry>();

  if (!error && Array.isArray(rows)) {
    for (const r of rows) {
      const em =
        typeof r.user_email === "string"
          ? r.user_email.trim().toLowerCase()
          : "";
      if (!em || !EMAIL_REGEX.test(em)) continue;
      const isPrimary =
        Boolean(company.claimed_by_user_id) &&
        r.user_id === company.claimed_by_user_id;
      byEmail.set(em, {
        email: em,
        role: isPrimary || r.role === "owner" ? "owner" : "editor",
        userId: typeof r.user_id === "string" ? r.user_id : null,
        isPrimaryOwner: isPrimary,
      });
    }
  }

  for (const em of company.organizer_emails) {
    if (!byEmail.has(em)) {
      byEmail.set(em, {
        email: em,
        role: "editor",
        userId: null,
        isPrimaryOwner: false,
      });
    }
  }

  return Array.from(byEmail.values()).sort((a, b) => {
    if (a.isPrimaryOwner !== b.isPrimaryOwner) {
      return a.isPrimaryOwner ? -1 : 1;
    }
    if (a.role !== b.role) {
      return a.role === "owner" ? -1 : 1;
    }
    return a.email.localeCompare(b.email);
  });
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

export async function logCompanyAuditEvent(
  supabase: SupabaseClient,
  params: {
    companyId: string;
    actorUserId: string;
    actorEmail: string;
    action: string;
    targetType?: string;
    targetId?: string;
    details?: Record<string, unknown>;
  },
): Promise<void> {
  try {
    await supabase.from("company_audit_logs").insert({
      company_id: params.companyId,
      actor_user_id: params.actorUserId,
      actor_email: params.actorEmail,
      action: params.action,
      target_type: params.targetType ?? null,
      target_id: params.targetId ?? null,
      details: params.details ?? {},
    });
  } catch {
    // Audit logging should never block primary mutations if migration isn't applied yet
  }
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
