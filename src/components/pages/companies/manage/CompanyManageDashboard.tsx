"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Briefcase,
  Building2,
  Calendar,
  ExternalLink,
  Loader2,
  LogOut,
  RefreshCw,
} from "lucide-react";
import AuthGateScreen from "./AuthGateScreen";
import ClaimCompanyPanel from "./ClaimCompanyPanel";
import CompanyProfileSection from "./CompanyProfileSection";
import EventsManagementSection from "./EventsManagementSection";
import OpportunitiesManagementSection from "./OpportunitiesManagementSection";
import type { ClaimableCompany, CompanyProfile, PortalUser } from "./types";

const AUTH_STATUS_URL = "https://auth.techinika.com/api/auth/status";
const AUTH_PORTAL_BASE = "https://auth.techinika.com";

type DashboardSection = "profile" | "events" | "opportunities";

interface AuthStatusResponse {
  authenticated?: boolean;
  user?: {
    id?: string;
    email?: string;
    user_metadata?: { name?: string };
  } | null;
  role?: string | null;
  isAdmin?: boolean;
  isActive?: boolean;
  name?: string | null;
  profilePicture?: string | null;
  access_token?: string | null;
  token?: string | null;
}

export default function CompanyManageDashboard() {
  const [loginUrl, setLoginUrl] = useState(AUTH_PORTAL_BASE);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [redirectingToAuth, setRedirectingToAuth] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [portalUser, setPortalUser] = useState<PortalUser | null>(null);
  const [bearerToken, setBearerToken] = useState<string | null>(null);

  const [loadingWorkspace, setLoadingWorkspace] = useState(false);
  const [needsClaim, setNeedsClaim] = useState(false);
  const [company, setCompany] = useState<CompanyProfile | null>(null);
  const [companies, setCompanies] = useState<
    Array<{ id: string; name: string; slug: string; is_active: boolean }>
  >([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(
    null,
  );

  const [claimableCompanies, setClaimableCompanies] = useState<
    ClaimableCompany[]
  >([]);
  const [claimSearch, setClaimSearch] = useState("");
  const [searchingClaimable, setSearchingClaimable] = useState(false);

  const [activeSection, setActiveSection] =
    useState<DashboardSection>("profile");

  const loadWorkspace = useCallback(
    async (
      companyIdOverride?: string | null,
      searchOverride?: string,
      tokenOverride?: string | null,
    ) => {
      setLoadingWorkspace(true);
      setAuthError(null);
      try {
        const params = new URLSearchParams();
        if (companyIdOverride) params.set("companyId", companyIdOverride);
        if (searchOverride) params.set("q", searchOverride);

        const activeToken =
          tokenOverride !== undefined ? tokenOverride : bearerToken;
        const headers: Record<string, string> = {};
        if (activeToken) {
          headers.Authorization = `Bearer ${activeToken}`;
        }

        const res = await fetch(
          `/api/companies/manage/me${params.toString() ? `?${params.toString()}` : ""}`,
          {
            credentials: "include",
            cache: "no-store",
            headers,
          },
        );
        const data = await res.json().catch(() => ({}));

        if (res.status === 401) {
          setPortalUser(null);
          setCompany(null);
          setBearerToken(null);
          setAuthError(
            "Your Techinika Auth session cookie was not received by this domain. Please sign in on auth.techinika.com and retry.",
          );
          return;
        }

        if (!res.ok) {
          throw new Error(data.error || "Failed to load company workspace.");
        }

        if (data.user) {
          setPortalUser(data.user as PortalUser);
        }

        if (data.needsClaim) {
          setNeedsClaim(true);
          setCompany(null);
          setCompanies([]);
          setClaimableCompanies(data.claimableCompanies || []);
        } else if (data.company) {
          setNeedsClaim(false);
          setCompany(data.company as CompanyProfile);
          setCompanies(data.companies || []);
          setSelectedCompanyId(data.company.id);
        }
      } catch (err) {
        setAuthError(
          err instanceof Error ? err.message : "Could not load workspace.",
        );
      } finally {
        setLoadingWorkspace(false);
      }
    },
    [bearerToken],
  );

  const checkAuthAndBoot = useCallback(async () => {
    setCheckingAuth(true);
    setAuthError(null);
    try {
      const res = await fetch(AUTH_STATUS_URL, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
        headers: { Accept: "application/json" },
      });

      const statusData = (await res.json().catch(() => null)) as
        | AuthStatusResponse
        | null;

      if (
        !res.ok ||
        !statusData ||
        statusData.authenticated !== true ||
        !statusData.user?.id ||
        !statusData.user?.email
      ) {
        setPortalUser(null);
        setCompany(null);
        setBearerToken(null);
        await fetch("/api/companies/manage/me", {
          method: "DELETE",
          credentials: "include",
          headers: { "X-Requested-With": "XMLHttpRequest" },
        }).catch(() => undefined);
        if (typeof window !== "undefined") {
          const targetRedirectUrl = `${AUTH_PORTAL_BASE}?redirect=${encodeURIComponent(
            window.location.href,
          )}`;
          setLoginUrl(targetRedirectUrl);
          setRedirectingToAuth(true);
          window.location.replace(targetRedirectUrl);
        }
        return;
      }

      setRedirectingToAuth(false);

      if (statusData.isActive === false) {
        setPortalUser(null);
        setBearerToken(null);
        await fetch("/api/companies/manage/me", {
          method: "DELETE",
          credentials: "include",
          headers: { "X-Requested-With": "XMLHttpRequest" },
        }).catch(() => undefined);
        setAuthError("Your Techinika account is currently inactive.");
        return;
      }

      const nextToken =
        typeof statusData.access_token === "string" && statusData.access_token
          ? statusData.access_token
          : typeof statusData.token === "string" && statusData.token
            ? statusData.token
            : null;
      setBearerToken(nextToken);

      setPortalUser({
        id: statusData.user.id,
        email: statusData.user.email,
        name:
          statusData.name ||
          statusData.user.user_metadata?.name ||
          statusData.user.email.split("@")[0],
        role: statusData.role ?? null,
        isAdmin: Boolean(statusData.isAdmin),
        isActive: true,
        profilePicture: statusData.profilePicture ?? null,
      });

      await loadWorkspace(selectedCompanyId, undefined, nextToken);
    } catch {
      setPortalUser(null);
      setBearerToken(null);
      setAuthError(
        "Unable to verify session with auth.techinika.com. Please ensure you are signed in and try again.",
      );
    } finally {
      setCheckingAuth(false);
    }
  }, [loadWorkspace, selectedCompanyId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (typeof window !== "undefined") {
        setLoginUrl(
          `${AUTH_PORTAL_BASE}?redirect=${encodeURIComponent(window.location.href)}`,
        );
      }
      void checkAuthAndBoot();
    }, 0);
    return () => clearTimeout(timer);
  }, [checkAuthAndBoot]);

  // Debounced search while claiming an unclaimed company
  useEffect(() => {
    if (!portalUser || !needsClaim) return;
    const timer = setTimeout(async () => {
      setSearchingClaimable(true);
      try {
        const params = new URLSearchParams();
        if (claimSearch.trim()) params.set("q", claimSearch.trim());
        const res = await fetch(
          `/api/companies/manage/me${params.toString() ? `?${params.toString()}` : ""}`,
          { credentials: "include", cache: "no-store" },
        );
        const data = await res.json().catch(() => ({}));
        if (res.ok && Array.isArray(data.claimableCompanies)) {
          setClaimableCompanies(data.claimableCompanies);
        }
      } finally {
        setSearchingClaimable(false);
      }
    }, 260);
    return () => clearTimeout(timer);
  }, [claimSearch, needsClaim, portalUser]);

  // Initial check spinner
  if (checkingAuth) {
    return (
      <div className="min-h-[calc(100vh-80px)] bg-slate-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl border border-slate-200 px-8 py-7 text-center space-y-3">
          <Loader2 className="w-6 h-6 animate-spin text-primary mx-auto" />
          <p className="text-sm font-semibold text-slate-800">
            Checking Techinika Auth session...
          </p>
        </div>
      </div>
    );
  }

  // Unauthenticated gate — auto-redirects to auth.techinika.com (no local login form)
  if (!portalUser) {
    return (
      <AuthGateScreen
        loginUrl={loginUrl}
        onRetryStatus={() => {
          setRedirectingToAuth(false);
          void checkAuthAndBoot();
        }}
        checking={checkingAuth}
        redirecting={redirectingToAuth}
        errorMessage={authError}
      />
    );
  }

  // Loading claimed company details
  if (loadingWorkspace && !company && !needsClaim) {
    return (
      <div className="min-h-[calc(100vh-80px)] bg-slate-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl border border-slate-200 px-8 py-7 text-center space-y-3">
          <Loader2 className="w-6 h-6 animate-spin text-primary mx-auto" />
          <p className="text-sm font-semibold text-slate-800">
            Loading your company workspace...
          </p>
        </div>
      </div>
    );
  }

  // Authenticated user with no claimed company yet -> Onboarding Claim Flow
  if (needsClaim || !company) {
    return (
      <div className="min-h-[calc(100vh-80px)] bg-slate-50">
        {authError && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
            <div
              role="alert"
              className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700"
            >
              {authError}
            </div>
          </div>
        )}
        <ClaimCompanyPanel
          user={portalUser}
          companies={claimableCompanies}
          searchQuery={claimSearch}
          onSearchChange={setClaimSearch}
          searching={searchingClaimable}
          onClaimed={async () => {
            await loadWorkspace();
          }}
        />
      </div>
    );
  }

  const navItems: Array<{
    id: DashboardSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "profile", label: "Company Profile", icon: Building2 },
    { id: "events", label: "Events & Check-In", icon: Calendar },
    { id: "opportunities", label: "Opportunities", icon: Briefcase },
  ];

  const sectionLabel =
    navItems.find((i) => i.id === activeSection)?.label || "Company Profile";

  return (
    <div className="min-h-[calc(100vh-80px)] bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Vertical Sidebar */}
          <aside className="lg:col-span-3 lg:sticky lg:top-24 bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-100 space-y-3">
              <div className="flex items-center gap-3">
                <Image
                  src={
                    company.image?.url || company.logo_url || "/techinika.png"
                  }
                  alt={company.name}
                  width={40}
                  height={40}
                  unoptimized
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-xl object-contain border border-slate-200 bg-slate-50 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-slate-950 truncate">
                    {company.name}
                  </p>
                  <p className="text-[11px] font-semibold text-slate-500">
                    {company.is_active ? "Active Company" : "Discontinued"} ·{" "}
                    {company.currentUserRole === "owner" ? "Owner" : "Editor"}
                  </p>
                </div>
              </div>

              {companies.length > 1 && (
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    Switch Claimed Company
                  </label>
                  <select
                    value={company.id}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setSelectedCompanyId(nextId);
                      void loadWorkspace(nextId);
                    }}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white outline-none focus:border-primary"
                  >
                    {companies.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <nav aria-label="Company management navigation" className="p-2 space-y-1">
              {navItems.map((item) => {
                const active = activeSection === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveSection(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors text-left ${
                      active
                        ? "bg-slate-950 text-white"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? "text-blue-300" : "text-slate-500"
                      }`}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="p-4 border-t border-slate-100 bg-slate-50/70 space-y-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <Image
                  src={portalUser.profilePicture || "/techinika.png"}
                  alt={portalUser.name}
                  width={32}
                  height={32}
                  unoptimized
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {portalUser.name}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {portalUser.email}
                  </p>
                </div>
              </div>

              <a
                href={AUTH_PORTAL_BASE}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 inline-flex items-center justify-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Manage Auth Session</span>
              </a>
            </div>
          </aside>

          {/* Main Workspace Area */}
          <main className="lg:col-span-9 space-y-6">
            {/* Contextual Top Header */}
            <div className="bg-white rounded-2xl border border-slate-200 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                  Company Management / {company.name}
                </p>
                <h1 className="text-lg font-extrabold text-slate-950 tracking-tight">
                  {sectionLabel}
                </h1>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/companies/${company.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5"
                >
                  Public Profile
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => void loadWorkspace(company.id)}
                  disabled={loadingWorkspace}
                  className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                  title="Refresh workspace"
                >
                  <RefreshCw
                    className={`w-4 h-4 ${
                      loadingWorkspace ? "animate-spin" : ""
                    }`}
                  />
                </button>
              </div>
            </div>

            {activeSection === "profile" && (
              <CompanyProfileSection
                key={company.id}
                company={company}
                onUpdated={(updated) => setCompany(updated)}
              />
            )}

            {activeSection === "events" && (
              <EventsManagementSection
                key={`events-${company.id}`}
                companyId={company.id}
                defaultOrgEmail={company.email || portalUser.email}
              />
            )}

            {activeSection === "opportunities" && (
              <OpportunitiesManagementSection
                key={`opps-${company.id}`}
                companyId={company.id}
                defaultLocation={company.location || company.country}
                defaultEmail={company.email || portalUser.email}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
