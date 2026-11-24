import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import OrganizerScannerPage from "@/components/pages/events/OrganizerScannerPage";
import CompanyAuthDeniedActions from "@/components/pages/companies/CompanyAuthDeniedActions";
import { getEventAdminClient, UUID_REGEX } from "@/lib/event-service";
import {
  canAccessCompany,
  ORGANIZER_COOKIE_NAME,
  resolveOrganizerScope,
  sanitizeCompanySettingsRedirect,
  verifyOrganizerSessionToken,
} from "@/lib/organizer-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Company Profile & MoMo Pay Settings | Techinika",
  description:
    "Manage your company name, MoMo Pay checkout details, and authorized event organizer emails.",
  robots: { index: false, follow: false },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ companyId?: string }>;
}) {
  const resolvedParams = await searchParams;
  const rawCompanyId =
    typeof resolvedParams?.companyId === "string"
      ? resolvedParams.companyId.trim()
      : "";

  const cookieStore = await cookies();
  const token = cookieStore.get(ORGANIZER_COOKIE_NAME)?.value;
  const session = await verifyOrganizerSessionToken(token);

  if (!session) {
    const safeNext =
      sanitizeCompanySettingsRedirect(
        rawCompanyId
          ? `/companies/settings?companyId=${encodeURIComponent(rawCompanyId)}`
          : "/companies/settings",
      ) || "/companies/settings";
    redirect(`/events/organizer?next=${encodeURIComponent(safeNext)}`);
  }

  const supabase = getEventAdminClient();
  if (!supabase) {
    return (
      <div className="min-h-screen bg-slate-50/60 flex items-center justify-center px-4 py-16">
        <div className="max-w-lg w-full bg-white rounded-2xl border border-slate-200/80 shadow-xs p-8 text-center space-y-4">
          <ShieldAlert className="w-10 h-10 text-red-600 mx-auto" />
          <h1 className="text-xl font-extrabold text-slate-950">
            Authorization Service Unavailable
          </h1>
          <p className="text-sm text-slate-600">
            Unable to verify company profile permissions right now. Please try
            again later.
          </p>
        </div>
      </div>
    );
  }

  const isInvalidCompanyId =
    Boolean(rawCompanyId) && !UUID_REGEX.test(rawCompanyId);
  const scope = await resolveOrganizerScope(
    supabase,
    session.email,
    session.userId,
  );
  const authorized =
    !isInvalidCompanyId && canAccessCompany(scope, rawCompanyId || null);

  if (!authorized) {
    return (
      <div className="min-h-screen bg-slate-50/60 flex items-center justify-center px-4 py-16">
        <div className="max-w-lg w-full bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="bg-slate-950 px-8 py-6 text-white text-center">
            <div className="w-12 h-12 rounded-2xl bg-red-500/15 border border-red-400/30 flex items-center justify-center mx-auto mb-3">
              <ShieldAlert className="w-6 h-6 text-red-400" />
            </div>
            <h1 className="text-xl font-extrabold tracking-tight">
              Company Access Restricted
            </h1>
            <p className="text-xs text-slate-300 mt-1">
              Signed in as <strong>{session.email}</strong>
            </p>
          </div>

          <div className="p-8 text-center space-y-4">
            <p className="text-sm text-slate-600 leading-relaxed">
              {isInvalidCompanyId
                ? "The requested company identifier is invalid."
                : rawCompanyId
                  ? "Your account is not associated with the selected company. Only the company's primary email or listed team organizer emails can view or edit its profile settings."
                  : "Your account does not have permission to manage a company profile. Only a company's primary email or listed team organizer emails can view or edit company settings."}
            </p>
            <CompanyAuthDeniedActions />
          </div>
        </div>
      </div>
    );
  }

  return (
    <OrganizerScannerPage
      initialTab="settings"
      requestedCompanyId={rawCompanyId}
    />
  );
}
