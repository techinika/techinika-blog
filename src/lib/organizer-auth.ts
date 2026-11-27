import type { SupabaseClient } from "@supabase/supabase-js";
import type { NextRequest, NextResponse } from "next/server";
import { getEnv } from "@/lib/env";
import { EMAIL_REGEX, getEventAdminClient, UUID_REGEX } from "@/lib/event-service";
import { timingSafeEqualStrings } from "@/lib/payment-providers";

export const ORGANIZER_COOKIE_NAME = "techinika_organizer_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

const globalForOrgAuth = globalThis as unknown as {
  __techinikaOrganizerAuthSecret?: string;
};

export interface OrganizerSession {
  email: string;
  userId?: string;
  method: "supabase";
  exp: number;
}

export interface OrganizerCompanySummary {
  id: string;
  name: string;
  slug: string;
  email: string | null;
  momo_pay_code: string | null;
  momo_pay_name: string | null;
  organizer_emails: string[];
}

export interface OrganizerScope {
  email: string;
  isPlatformStaff: boolean;
  companyIds: string[];
  directEventIds: string[];
  companies: OrganizerCompanySummary[];
}

function getOrganizerSecret(): string {
  const configured =
    getEnv("EVENT_TOKEN_SECRET") ||
    getEnv("WORKER_API_KEY") ||
    getEnv("SUPABASE_SERVICE_ROLE_KEY");

  if (configured && configured.length > 0) {
    return `organizer:${configured}`;
  }

  if (!globalForOrgAuth.__techinikaOrganizerAuthSecret) {
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    globalForOrgAuth.__techinikaOrganizerAuthSecret = Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  return `organizer:${globalForOrgAuth.__techinikaOrganizerAuthSecret}`;
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(b64url: string): string | null {
  try {
    const padded =
      b64url.replace(/-/g, "+").replace(/_/g, "/") +
      "=".repeat((4 - (b64url.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

async function signPayload(payloadB64: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(getOrganizerSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(payloadB64));
  const bytes = new Uint8Array(sig);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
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

export function sanitizeCompanySettingsRedirect(rawNext: unknown): string {
  if (typeof rawNext !== "string") return "";
  const trimmed = rawNext.trim();
  if (
    !trimmed.startsWith("/companies/settings") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\")
  ) {
    return "";
  }
  try {
    const parsed = new URL(trimmed, "https://techinika.com");
    if (parsed.origin !== "https://techinika.com") return "";
    if (parsed.pathname !== "/companies/settings") return "";
    const companyId = parsed.searchParams.get("companyId")?.trim();
    if (companyId) {
      if (!UUID_REGEX.test(companyId)) return "/companies/settings";
      return `/companies/settings?companyId=${encodeURIComponent(companyId)}`;
    }
    return "/companies/settings";
  } catch {
    return "";
  }
}

export async function createOrganizerSessionToken(
  email: string,
  userId?: string,
): Promise<string> {
  const session: OrganizerSession = {
    email: email.trim().toLowerCase(),
    userId,
    method: "supabase",
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const payloadB64 = toBase64Url(JSON.stringify(session));
  const signature = await signPayload(payloadB64);
  return `${payloadB64}.${signature}`;
}

export async function verifyOrganizerSessionToken(
  token: string | null | undefined,
): Promise<OrganizerSession | null> {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payloadB64, providedSig] = parts;
  if (!payloadB64 || !providedSig) return null;

  const expectedSig = await signPayload(payloadB64);
  if (!timingSafeEqualStrings(providedSig, expectedSig)) {
    return null;
  }

  const decoded = fromBase64Url(payloadB64);
  if (!decoded) return null;

  try {
    const parsed = JSON.parse(decoded) as Partial<OrganizerSession>;
    if (
      typeof parsed.email !== "string" ||
      parsed.method !== "supabase" ||
      typeof parsed.exp !== "number"
    ) {
      return null;
    }

    if (parsed.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }

    return {
      email: parsed.email.trim().toLowerCase(),
      userId: typeof parsed.userId === "string" ? parsed.userId : undefined,
      method: "supabase",
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

export async function getOrganizerSessionFromRequest(
  request: NextRequest,
): Promise<OrganizerSession | null> {
  const cookieVal = request.cookies.get(ORGANIZER_COOKIE_NAME)?.value;
  return verifyOrganizerSessionToken(cookieVal);
}

function isSecureCookieContext(request?: NextRequest): boolean {
  if (process.env.NODE_ENV === "production") return true;
  if (!request) return false;
  const proto = request.headers.get("x-forwarded-proto");
  return proto === "https" || request.nextUrl.protocol === "https:";
}

export function setOrganizerSessionCookie(
  response: NextResponse,
  token: string,
  request?: NextRequest,
): void {
  const secure = isSecureCookieContext(request);
  response.cookies.set(ORGANIZER_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: secure ? "none" : "lax",
    secure,
    partitioned: secure ? true : undefined,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearOrganizerSessionCookie(
  response: NextResponse,
  request?: NextRequest,
): void {
  const secure = isSecureCookieContext(request);
  response.cookies.set(ORGANIZER_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: secure ? "none" : "lax",
    secure,
    partitioned: secure ? true : undefined,
    path: "/",
    maxAge: 0,
  });
}

export async function resolveOrganizerScope(
  supabase: SupabaseClient,
  rawEmail: string,
  userId?: string,
): Promise<OrganizerScope> {
  const email = rawEmail.trim().toLowerCase();

  // 1. Check platform staff directory (active authors linked via auth.uid = authors.id or authors.auth_user_id)
  let isPlatformStaff = false;
  if (userId && UUID_REGEX.test(userId)) {
    const { data: authorRow, error: authorErr } = await supabase
      .from("authors")
      .select("id, active")
      .or(`id.eq.${userId},auth_user_id.eq.${userId}`)
      .maybeSingle();

    if (!authorErr && authorRow) {
      isPlatformStaff = authorRow.active !== false;
    } else if (authorErr) {
      const { data: fallbackAuthor } = await supabase
        .from("authors")
        .select("id, active")
        .eq("id", userId)
        .maybeSingle();
      isPlatformStaff = Boolean(fallbackAuthor && fallbackAuthor.active !== false);
    }
  }

  // 2. Load companies (featured_startups) with fallback if migration not yet applied
  let companyRows: Array<{
    id: string;
    name: string;
    slug: string;
    email?: string | null;
    momo_pay_code?: string | null;
    momo_pay_name?: string | null;
    organizer_emails?: unknown;
  }> = [];

  const { data: fullCompanies, error: compErr } = await supabase
    .from("featured_startups")
    .select("id, name, slug, email, momo_pay_code, momo_pay_name, organizer_emails")
    .order("name", { ascending: true });

  if (!compErr && fullCompanies) {
    companyRows = fullCompanies;
  } else {
    const { data: basicCompanies } = await supabase
      .from("featured_startups")
      .select("id, name, slug, email")
      .order("name", { ascending: true });
    companyRows = basicCompanies ?? [];
  }

  const matchedCompanies: OrganizerCompanySummary[] = [];
  for (const row of companyRows) {
    const primaryEmail = (row.email || "").trim().toLowerCase();
    const extraEmails = normalizeEmailList(row.organizer_emails);
    const belongsToCompany =
      isPlatformStaff ||
      primaryEmail === email ||
      extraEmails.includes(email);

    if (belongsToCompany) {
      matchedCompanies.push({
        id: row.id,
        name: row.name,
        slug: row.slug,
        email: primaryEmail || null,
        momo_pay_code: row.momo_pay_code?.trim() || null,
        momo_pay_name: row.momo_pay_name?.trim() || null,
        organizer_emails: extraEmails,
      });
    }
  }

  const companyIds = matchedCompanies
    .filter((c) => {
      const primary = (c.email || "").trim().toLowerCase();
      return primary === email || c.organizer_emails.includes(email);
    })
    .map((c) => c.id);

  // 3. Load events where the email is directly assigned in events.organizer_emails
  const directEventIds: string[] = [];
  const { data: eventEmailRows, error: evErr } = await supabase
    .from("events")
    .select("id, organizer_emails");

  if (!evErr && eventEmailRows) {
    for (const ev of eventEmailRows) {
      const evEmails = normalizeEmailList(ev.organizer_emails);
      if (evEmails.includes(email)) {
        directEventIds.push(ev.id);
      }
    }
  }

  return {
    email,
    isPlatformStaff,
    companyIds,
    directEventIds,
    companies: matchedCompanies,
  };
}

export function canAccessEvent(
  scope: OrganizerScope,
  event: { id: string; organizer_id?: string | null },
): boolean {
  if (scope.isPlatformStaff) return true;
  if (event.organizer_id && scope.companyIds.includes(event.organizer_id)) {
    return true;
  }
  return scope.directEventIds.includes(event.id);
}

export function canManageEventAccess(
  scope: OrganizerScope,
  event: { organizer_id?: string | null },
): boolean {
  if (scope.isPlatformStaff) return true;
  return Boolean(
    event.organizer_id && scope.companyIds.includes(event.organizer_id),
  );
}

export function canAccessCompany(
  scope: OrganizerScope,
  companyId?: string | null,
): boolean {
  if (scope.isPlatformStaff) {
    if (!companyId) return true;
    return scope.companies.some((c) => c.id === companyId);
  }
  if (!companyId) {
    return scope.companyIds.length > 0;
  }
  return scope.companyIds.includes(companyId);
}

export async function verifySupabaseOrganizerAccess(
  accessToken: string,
): Promise<{
  authorized: boolean;
  email?: string;
  userId?: string;
  scope?: OrganizerScope;
  reason?: string;
}> {
  const supabase = getEventAdminClient();
  if (!supabase) {
    return { authorized: false, reason: "Database not configured" };
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser(accessToken);

  if (error || !user?.email) {
    return {
      authorized: false,
      reason: "Invalid or expired organizer credentials",
    };
  }

  const email = user.email.trim().toLowerCase();
  const scope = await resolveOrganizerScope(supabase, email, user.id);

  if (
    !scope.isPlatformStaff &&
    scope.companyIds.length === 0 &&
    scope.directEventIds.length === 0
  ) {
    return {
      authorized: false,
      reason:
        "This email is not linked to an organizing company or event. Ask your company admin to add your email in Company Profile Settings or Event Access.",
    };
  }

  return {
    authorized: true,
    email,
    userId: user.id,
    scope,
  };
}
