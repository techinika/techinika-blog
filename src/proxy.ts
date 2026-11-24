import { NextRequest, NextResponse } from "next/server";
import { getEventAdminClient, UUID_REGEX } from "@/lib/event-service";
import {
  canAccessCompany,
  clearOrganizerSessionCookie,
  getOrganizerSessionFromRequest,
  resolveOrganizerScope,
  sanitizeCompanySettingsRedirect,
} from "@/lib/organizer-auth";

export const config = {
  matcher: [
    "/companies/settings/:path*",
    "/api/events/organizer/company/:path*",
  ],
};

export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const isApiRoute = pathname.startsWith("/api/");
  const session = await getOrganizerSessionFromRequest(request);

  if (!session) {
    if (isApiRoute) {
      const response = NextResponse.json(
        { error: "Organizer authentication required" },
        { status: 401 },
      );
      clearOrganizerSessionCookie(response, request);
      return response;
    }

    const safeNext =
      sanitizeCompanySettingsRedirect(`${pathname}${request.nextUrl.search}`) ||
      "/companies/settings";
    const loginUrl = new URL("/events/organizer", request.url);
    loginUrl.searchParams.set("next", safeNext);
    const response = NextResponse.redirect(loginUrl);
    clearOrganizerSessionCookie(response, request);
    return response;
  }

  const supabase = getEventAdminClient();
  if (!supabase) {
    if (isApiRoute) {
      return NextResponse.json(
        { error: "Database not configured" },
        { status: 500 },
      );
    }
    return NextResponse.next();
  }

  const scope = await resolveOrganizerScope(
    supabase,
    session.email,
    session.userId,
  );
  const requestedCompanyId = searchParams.get("companyId")?.trim() || "";

  if (requestedCompanyId && !UUID_REGEX.test(requestedCompanyId)) {
    if (isApiRoute) {
      return NextResponse.json(
        { error: "Invalid company ID" },
        { status: 400 },
      );
    }
    const headers = new Headers(request.headers);
    headers.set("x-company-auth-denied", "invalid_company");
    return NextResponse.next({ request: { headers } });
  }

  const hasAccess = canAccessCompany(scope, requestedCompanyId || null);
  if (!hasAccess) {
    if (isApiRoute) {
      return NextResponse.json(
        {
          error: requestedCompanyId
            ? "You are not authorized to view or edit this company's settings."
            : "Company profile authorization required. Only authorized company owners or listed team emails can access company settings.",
          companies: [],
          isPlatformStaff: false,
        },
        { status: 403 },
      );
    }

    const headers = new Headers(request.headers);
    headers.set(
      "x-company-auth-denied",
      requestedCompanyId ? "company_mismatch" : "no_company",
    );
    return NextResponse.next({ request: { headers } });
  }

  return NextResponse.next();
}
