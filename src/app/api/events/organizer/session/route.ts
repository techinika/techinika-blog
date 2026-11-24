import { NextRequest, NextResponse } from "next/server";
import { getEventAdminClient } from "@/lib/event-service";
import {
  clearOrganizerSessionCookie,
  createOrganizerSessionToken,
  getOrganizerSessionFromRequest,
  isSameOriginRequest,
  resolveOrganizerScope,
  setOrganizerSessionCookie,
  verifySupabaseOrganizerAccess,
} from "@/lib/organizer-auth";

export async function GET(request: NextRequest) {
  const session = await getOrganizerSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({
      authenticated: false,
      email: null,
      method: null,
      scope: null,
    });
  }

  const supabase = getEventAdminClient();
  if (!supabase) {
    return NextResponse.json({
      authenticated: true,
      email: session.email,
      method: session.method,
      scope: null,
    });
  }

  const scope = await resolveOrganizerScope(
    supabase,
    session.email,
    session.userId,
  );
  if (
    !scope.isPlatformStaff &&
    scope.companyIds.length === 0 &&
    scope.directEventIds.length === 0
  ) {
    const response = NextResponse.json({
      authenticated: false,
      email: null,
      method: null,
      scope: null,
    });
    clearOrganizerSessionCookie(response, request);
    return response;
  }

  return NextResponse.json({
    authenticated: true,
    email: session.email,
    method: session.method,
    scope: {
      isPlatformStaff: scope.isPlatformStaff,
      companyCount: scope.companies.length,
      companyIds: scope.isPlatformStaff
        ? scope.companies.map((c) => c.id)
        : scope.companyIds,
      directEventCount: scope.directEventIds.length,
    },
  });
}

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Invalid request payload" },
      { status: 400 },
    );
  }

  const accessToken =
    typeof body.accessToken === "string" ? body.accessToken.trim() : "";
  if (!accessToken) {
    return NextResponse.json(
      { error: "Access token is required" },
      { status: 400 },
    );
  }

  const check = await verifySupabaseOrganizerAccess(accessToken);
  if (!check.authorized || !check.email) {
    return NextResponse.json(
      { error: check.reason || "Unauthorized" },
      { status: 403 },
    );
  }

  const token = await createOrganizerSessionToken(check.email, check.userId);
  const response = NextResponse.json({
    success: true,
    email: check.email,
    method: "supabase",
    scope: check.scope
      ? {
          isPlatformStaff: check.scope.isPlatformStaff,
          companyCount: check.scope.companies.length,
          companyIds: check.scope.isPlatformStaff
            ? check.scope.companies.map((c) => c.id)
            : check.scope.companyIds,
          directEventCount: check.scope.directEventIds.length,
        }
      : null,
  });
  setOrganizerSessionCookie(response, token, request);
  return response;
}

export async function DELETE(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }
  const response = NextResponse.json({ success: true });
  clearOrganizerSessionCookie(response, request);
  return response;
}
