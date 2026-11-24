"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Plus,
  QrCode,
  RotateCcw,
  Save,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Ticket,
  UserCheck,
  UserPlus,
  Users,
  X,
  XCircle,
} from "lucide-react";
import supabase from "@/supabase/supabase";
import QrScannerPanel from "@/components/parts/events/QrScannerPanel";

export type OrganizerTab = "scanner" | "events" | "settings";

interface OrganizerEvent {
  id: string;
  title: string;
  slug: string;
  location?: string | null;
  status?: string | null;
  dateLabel?: string | null;
  organizerId?: string | null;
  organizerName?: string | null;
  organizerEmails?: string[];
  companyOrganizerEmails?: string[];
  canManageAccess?: boolean;
}

interface CompanyProfile {
  id: string;
  name: string;
  slug: string;
  email: string | null;
  momo_pay_code: string | null;
  momo_pay_name: string | null;
  organizer_emails: string[];
}

interface AttendanceStats {
  total: number;
  confirmed: number;
  checkedIn: number;
  remaining: number;
  pending: number;
}

interface RecentCheckIn {
  registrationId: string;
  eventId: string;
  eventTitle: string;
  attendeeName: string;
  attendeeEmail: string;
  ticketName: string;
  checkedInAt: string;
}

interface VerifiedTicketResult {
  valid: boolean;
  verdict:
    | "checked_in"
    | "valid"
    | "already_checked_in"
    | "unpaid"
    | "pending_approval"
    | "cancelled"
    | "wrong_event"
    | "invalid_token"
    | "not_found";
  message: string;
  tokenVerified: boolean;
  ticket: {
    registrationId: string;
    status: string;
    ticketName: string;
    amount: number;
    currency: string;
    attendeeName: string;
    attendeeEmail: string;
    createdAt: string;
    checkedInAt: string | null;
    event: {
      id: string;
      title: string;
      slug: string;
      location?: string | null;
      format?: string | null;
      dateLabel?: string | null;
    } | null;
    invoice: {
      id: string;
      status: string;
      paymentMethod?: string | null;
      paymentReference?: string | null;
      paidAt?: string | null;
    } | null;
  } | null;
}

function formatTimestamp(iso?: string | null): string {
  if (!iso) return "N/A";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "N/A";
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function isValidEmailInput(val: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
}

export default function OrganizerScannerPage({
  initialTab = "scanner",
  redirectAfterLogin = "",
  requestedCompanyId = "",
}: {
  initialTab?: OrganizerTab;
  redirectAfterLogin?: string;
  requestedCompanyId?: string;
}) {
  const router = useRouter();
  const [sessionLoading, setSessionLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [organizerEmail, setOrganizerEmail] = useState<string | null>(null);
  const [isPlatformStaff, setIsPlatformStaff] = useState(false);
  const [authorizedCompanyIds, setAuthorizedCompanyIds] = useState<string[]>([]);
  const [companyAccessDenied, setCompanyAccessDenied] = useState<string | null>(
    null,
  );
  const [activeTab, setActiveTab] = useState<OrganizerTab>(initialTab);

  // Auth form states
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Dashboard states
  const [events, setEvents] = useState<OrganizerEvent[]>([]);
  const [selectedEventId, setSelectedEventId] = useState("");
  const [stats, setStats] = useState<AttendanceStats>({
    total: 0,
    confirmed: 0,
    checkedIn: 0,
    remaining: 0,
    pending: 0,
  });
  const [recentCheckIns, setRecentCheckIns] = useState<RecentCheckIn[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(false);

  // Scanner & Verification states
  const [autoCheckIn, setAutoCheckIn] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [lastQrValue, setLastQrValue] = useState("");
  const [result, setResult] = useState<VerifiedTicketResult | null>(null);

  // Company Profile Settings states
  const [companies, setCompanies] = useState<CompanyProfile[]>([]);
  const [loadingCompanies, setLoadingCompanies] = useState(false);
  const [selectedCompanyId, setSelectedCompanyId] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [companyEmail, setCompanyEmail] = useState("");
  const [momoPayCode, setMomoPayCode] = useState("");
  const [momoPayName, setMomoPayName] = useState("");
  const [companyOrganizerEmails, setCompanyOrganizerEmails] = useState<string[]>(
    [],
  );
  const [newCompanyEmail, setNewCompanyEmail] = useState("");
  const [savingCompany, setSavingCompany] = useState(false);
  const [companyStatusMsg, setCompanyStatusMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Event Organizer Emails editor states
  const [eventEmailDrafts, setEventEmailDrafts] = useState<
    Record<string, string[]>
  >({});
  const [eventEmailInputs, setEventEmailInputs] = useState<
    Record<string, string>
  >({});
  const [savingEventId, setSavingEventId] = useState<string | null>(null);
  const [eventSaveMsg, setEventSaveMsg] = useState<
    Record<string, { type: "success" | "error"; text: string }>
  >({});

  const hydrateCompanyForm = useCallback((company: CompanyProfile | undefined) => {
    if (!company) return;
    setSelectedCompanyId(company.id);
    setCompanyName(company.name || "");
    setCompanyEmail(company.email || "");
    setMomoPayCode(company.momo_pay_code || "");
    setMomoPayName(company.momo_pay_name || "");
    setCompanyOrganizerEmails(company.organizer_emails || []);
    setCompanyStatusMsg(null);
  }, []);

  const isAuthorizedForCompany = useCallback(
    (companyId: string) => {
      if (!authenticated || !companyId) return false;
      if (isPlatformStaff) {
        return companies.some((c) => c.id === companyId);
      }
      if (!authorizedCompanyIds.includes(companyId)) return false;

      const matchedCompany = companies.find((c) => c.id === companyId);
      if (!matchedCompany) return false;

      const normalizedUserEmail = (organizerEmail || "").trim().toLowerCase();
      const primary = (matchedCompany.email || "").trim().toLowerCase();
      return (
        primary === normalizedUserEmail ||
        (matchedCompany.organizer_emails || []).some(
          (em) => em.trim().toLowerCase() === normalizedUserEmail,
        )
      );
    },
    [
      authenticated,
      isPlatformStaff,
      authorizedCompanyIds,
      companies,
      organizerEmail,
    ],
  );

  const fetchCompanyProfiles = useCallback(async () => {
    setLoadingCompanies(true);
    try {
      const qs = requestedCompanyId
        ? `?companyId=${encodeURIComponent(requestedCompanyId)}`
        : "";
      const res = await fetch(`/api/events/organizer/company${qs}`);
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const payload = await res.json().catch(() => ({}));
      if (res.status === 403 || res.status === 400) {
        setCompanies([]);
        setSelectedCompanyId("");
        setCompanyAccessDenied(
          payload.error ||
            "You are not authorized to view or edit settings for this company.",
        );
        return;
      }
      if (res.ok) {
        const list = (payload.companies ?? []) as CompanyProfile[];
        setCompanies(list);
        setCompanyAccessDenied(null);
        if (list.length > 0) {
          setSelectedCompanyId((prev) => {
            const preferredId = requestedCompanyId || prev;
            const match = list.find((c) => c.id === preferredId) ?? list[0];
            hydrateCompanyForm(match);
            return match.id;
          });
        } else {
          setSelectedCompanyId("");
        }
      }
    } finally {
      setLoadingCompanies(false);
    }
  }, [hydrateCompanyForm, requestedCompanyId]);

  const fetchOrganizerData = useCallback(async (eventIdFilter: string) => {
    setLoadingEvents(true);
    try {
      const qs = eventIdFilter
        ? `?eventId=${encodeURIComponent(eventIdFilter)}`
        : "";
      const res = await fetch(`/api/events/organizer/events${qs}`);
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const payload = await res.json().catch(() => ({}));
      if (res.ok) {
        const loadedEvents = (payload.events ?? []) as OrganizerEvent[];
        setEvents(loadedEvents);
        setEventEmailDrafts((prev) => {
          const next = { ...prev };
          for (const ev of loadedEvents) {
            next[ev.id] = ev.organizerEmails ?? [];
          }
          return next;
        });
        if (payload.stats) setStats(payload.stats);
        setRecentCheckIns(payload.recentCheckIns ?? []);
      }
    } finally {
      setLoadingEvents(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/events/organizer/session");
        const payload = await res.json().catch(() => ({}));
        if (!active) return;

        if (payload.authenticated) {
          const staff = Boolean(payload.scope?.isPlatformStaff);
          const companyIds = Array.isArray(payload.scope?.companyIds)
            ? (payload.scope.companyIds as string[])
            : [];

          setAuthenticated(true);
          setOrganizerEmail(payload.email ?? null);
          setIsPlatformStaff(staff);
          setAuthorizedCompanyIds(companyIds);

          if (
            redirectAfterLogin &&
            (staff || companyIds.length > 0)
          ) {
            router.replace(redirectAfterLogin);
            return;
          }

          await Promise.all([fetchOrganizerData(""), fetchCompanyProfiles()]);
        }
      } finally {
        if (active) setSessionLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [fetchOrganizerData, fetchCompanyProfiles, redirectAfterLogin, router]);

  const handleEventFilterChange = async (eventId: string) => {
    setSelectedEventId(eventId);
    await fetchOrganizerData(eventId);
  };

  const handleSupabaseLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    setAuthError(null);
    try {
      const { data: authData, error: signInErr } =
        await supabase.auth.signInWithPassword({
          email: loginEmail.trim(),
          password: loginPassword,
        });

      if (signInErr || !authData.session?.access_token) {
        throw new Error(
          signInErr?.message || "Invalid organizer email or password",
        );
      }

      const res = await fetch("/api/events/organizer/session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
        body: JSON.stringify({
          accessToken: authData.session.access_token,
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          payload.error || "Account is not authorized for organizer access",
        );
      }

      const staff = Boolean(payload.scope?.isPlatformStaff);
      const companyIds = Array.isArray(payload.scope?.companyIds)
        ? (payload.scope.companyIds as string[])
        : [];

      setAuthenticated(true);
      setOrganizerEmail(payload.email ?? loginEmail.trim().toLowerCase());
      setIsPlatformStaff(staff);
      setAuthorizedCompanyIds(companyIds);
      setLoginPassword("");

      if (redirectAfterLogin && (staff || companyIds.length > 0)) {
        router.replace(redirectAfterLogin);
        return;
      }

      if (redirectAfterLogin && !staff && companyIds.length === 0) {
        setCompanyAccessDenied(
          "Your account has event scanner access only and is not linked to any company profile settings.",
        );
      }

      await Promise.all([
        fetchOrganizerData(selectedEventId),
        fetchCompanyProfiles(),
      ]);
    } catch (err: unknown) {
      setAuthError(
        err instanceof Error ? err.message : "Organizer sign-in failed",
      );
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await Promise.allSettled([
      fetch("/api/events/organizer/session", {
        method: "DELETE",
        headers: { "X-Requested-With": "XMLHttpRequest" },
      }),
      supabase.auth.signOut(),
    ]);
    setAuthenticated(false);
    setOrganizerEmail(null);
    setIsPlatformStaff(false);
    setAuthorizedCompanyIds([]);
    setCompanyAccessDenied(null);
    setResult(null);
    setCompanies([]);
    setSelectedCompanyId("");
    setEvents([]);
  };

  const runVerifyTicket = useCallback(
    async (
      qrValue: string,
      actionOverride?: "verify" | "check_in" | "undo_check_in",
    ) => {
      if (!qrValue.trim()) return;
      setVerifying(true);
      setVerifyError(null);
      setLastQrValue(qrValue);

      try {
        const res = await fetch("/api/events/organizer/verify-ticket", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Requested-With": "XMLHttpRequest",
          },
          body: JSON.stringify({
            qrValue,
            eventId: selectedEventId || undefined,
            autoCheckIn,
            action: actionOverride,
          }),
        });

        if (res.status === 401) {
          setAuthenticated(false);
          setAuthError("Organizer session expired. Please sign in again.");
          return;
        }

        const payload = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(payload.error || "Verification request failed");
        }

        setResult(payload as VerifiedTicketResult);
        if (
          payload.verdict === "checked_in" ||
          actionOverride === "undo_check_in"
        ) {
          void fetchOrganizerData(selectedEventId);
        }
      } catch (err: unknown) {
        setVerifyError(
          err instanceof Error ? err.message : "Could not verify QR ticket",
        );
      } finally {
        setVerifying(false);
      }
    },
    [selectedEventId, autoCheckIn, fetchOrganizerData],
  );

  const handleAddCompanyOrganizerEmail = () => {
    const clean = newCompanyEmail.trim().toLowerCase();
    if (!clean) return;
    if (!isValidEmailInput(clean)) {
      setCompanyStatusMsg({
        type: "error",
        text: "Please enter a valid email address before adding.",
      });
      return;
    }
    setCompanyStatusMsg(null);
    if (!companyOrganizerEmails.includes(clean)) {
      setCompanyOrganizerEmails((prev) => [...prev, clean]);
    }
    setNewCompanyEmail("");
  };

  const handleRemoveCompanyOrganizerEmail = (emailToRemove: string) => {
    setCompanyOrganizerEmails((prev) =>
      prev.filter((item) => item !== emailToRemove),
    );
  };

  const handleSaveCompanyProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCompanyId) return;

    if (!isAuthorizedForCompany(selectedCompanyId)) {
      setCompanyStatusMsg({
        type: "error",
        text: "Unauthorized: your signed-in account is not linked to this company profile.",
      });
      return;
    }

    setSavingCompany(true);
    setCompanyStatusMsg(null);

    try {
      let pendingEmails = [...companyOrganizerEmails];
      const trailing = newCompanyEmail.trim().toLowerCase();
      if (trailing) {
        if (!isValidEmailInput(trailing)) {
          throw new Error("Please enter a valid organizer email address.");
        }
        if (!pendingEmails.includes(trailing)) {
          pendingEmails = [...pendingEmails, trailing];
        }
        setCompanyOrganizerEmails(pendingEmails);
        setNewCompanyEmail("");
      }

      const res = await fetch("/api/events/organizer/company", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
        body: JSON.stringify({
          companyId: selectedCompanyId,
          name: companyName.trim(),
          email: companyEmail.trim(),
          momoPayCode: momoPayCode.trim(),
          momoPayName: momoPayName.trim(),
          organizerEmails: pendingEmails,
        }),
      });

      const payload = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (res.status === 403) {
        setCompanyAccessDenied(
          payload.error ||
            "You do not have permission to edit this company profile.",
        );
        throw new Error(
          payload.error ||
            "You do not have permission to edit this company profile.",
        );
      }
      if (!res.ok) {
        throw new Error(payload.error || "Could not save company profile");
      }

      const updatedCompany = payload.company as CompanyProfile;
      setCompanies((prev) =>
        prev.map((c) => (c.id === updatedCompany.id ? updatedCompany : c)),
      );
      hydrateCompanyForm(updatedCompany);
      setCompanyStatusMsg({
        type: "success",
        text: "Company profile, MoMo Pay details, and organizer emails saved.",
      });
      void fetchOrganizerData(selectedEventId);
    } catch (err: unknown) {
      setCompanyStatusMsg({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Failed to save company profile settings",
      });
    } finally {
      setSavingCompany(false);
    }
  };

  const handleAddEventEmail = (eventId: string) => {
    const raw = (eventEmailInputs[eventId] || "").trim().toLowerCase();
    if (!raw) return;
    if (!isValidEmailInput(raw)) {
      setEventSaveMsg((prev) => ({
        ...prev,
        [eventId]: { type: "error", text: "Enter a valid email address." },
      }));
      return;
    }

    setEventSaveMsg((prev) => {
      const copy = { ...prev };
      delete copy[eventId];
      return copy;
    });
    setEventEmailDrafts((prev) => {
      const current = prev[eventId] ?? [];
      if (current.includes(raw)) return prev;
      return { ...prev, [eventId]: [...current, raw] };
    });
    setEventEmailInputs((prev) => ({ ...prev, [eventId]: "" }));
  };

  const handleRemoveEventEmail = (eventId: string, emailToRemove: string) => {
    setEventEmailDrafts((prev) => ({
      ...prev,
      [eventId]: (prev[eventId] ?? []).filter((e) => e !== emailToRemove),
    }));
  };

  const handleSaveEventOrganizerEmails = async (
    eventId: string,
    overrideList?: string[],
  ) => {
    setSavingEventId(eventId);
    setEventSaveMsg((prev) => {
      const copy = { ...prev };
      delete copy[eventId];
      return copy;
    });

    try {
      let emailsToSave = overrideList ?? [...(eventEmailDrafts[eventId] ?? [])];
      const trailing = (eventEmailInputs[eventId] || "").trim().toLowerCase();
      if (!overrideList && trailing) {
        if (!isValidEmailInput(trailing)) {
          throw new Error("Please enter a valid email address.");
        }
        if (!emailsToSave.includes(trailing)) {
          emailsToSave = [...emailsToSave, trailing];
        }
        setEventEmailDrafts((prev) => ({ ...prev, [eventId]: emailsToSave }));
        setEventEmailInputs((prev) => ({ ...prev, [eventId]: "" }));
      }

      const res = await fetch(`/api/events/organizer/events/${eventId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
        body: JSON.stringify({ organizerEmails: emailsToSave }),
      });

      const payload = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (!res.ok) {
        throw new Error(payload.error || "Failed to save event organizer emails");
      }

      setEvents((prev) =>
        prev.map((ev) =>
          ev.id === eventId
            ? { ...ev, organizerEmails: payload.organizerEmails ?? emailsToSave }
            : ev,
        ),
      );
      setEventEmailDrafts((prev) => ({
        ...prev,
        [eventId]: payload.organizerEmails ?? emailsToSave,
      }));
      setEventSaveMsg((prev) => ({
        ...prev,
        [eventId]: {
          type: "success",
          text:
            emailsToSave.length > 0
              ? "Event organizer emails updated."
              : "Cleared event overrides — using company emails.",
        },
      }));
    } catch (err: unknown) {
      setEventSaveMsg((prev) => ({
        ...prev,
        [eventId]: {
          type: "error",
          text:
            err instanceof Error
              ? err.message
              : "Could not update event organizer emails",
        },
      }));
    } finally {
      setSavingEventId(null);
    }
  };

  if (sessionLoading) {
    return (
      <div className="min-h-screen bg-slate-50/60 flex items-center justify-center px-4">
        <div className="flex items-center gap-3 text-slate-600 text-sm font-medium">
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
          Loading organizer portal...
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-slate-50/60 py-14 px-4">
        <div className="max-w-md mx-auto bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="bg-slate-950 p-7 text-white">
            <Link
              href="/events"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 hover:text-white transition-colors mb-4"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Events
            </Link>
            <div className="flex items-center gap-2 text-blue-300 text-xs font-semibold uppercase tracking-[0.14em] mb-2">
              <ShieldCheck size={14} /> Organizer &amp; Company Portal
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              Organizer Sign In
            </h1>
            <p className="text-slate-300 text-sm mt-1">
              Sign in with your company email or authorized event organizer email
              to scan QR passes and manage company MoMo Pay settings.
            </p>
          </div>

          <div className="p-7 space-y-5">
            {redirectAfterLogin && (
              <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 flex items-start gap-2">
                <Lock className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <span>
                  Authentication required: sign in with your company&apos;s
                  primary or authorized team email to access Company Profile
                  Settings.
                </span>
              </div>
            )}

            {authError && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700"
              >
                {authError}
              </div>
            )}

            <form onSubmit={handleSupabaseLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="org-email"
                  className="block text-sm font-semibold text-slate-700 mb-1.5"
                >
                  Organizer or Company Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="org-email"
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="events@yourcompany.com"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="org-password"
                  className="block text-sm font-semibold text-slate-700 mb-1.5"
                >
                  Password
                </label>
                <input
                  id="org-password"
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full py-3 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {authSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Sign In to Organizer Portal
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <header className="bg-slate-950 text-white py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <Link
              href="/events"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              All Events
            </Link>

            <div className="flex items-center gap-3">
              {organizerEmail && (
                <span className="text-xs text-slate-300 hidden sm:inline">
                  Signed in as <strong>{organizerEmail}</strong>
                </span>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors inline-flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <p className="inline-flex items-center gap-2 text-blue-300 text-xs font-semibold uppercase tracking-[0.14em] mb-2">
                <ShieldCheck className="w-4 h-4" /> Company Organizer Portal
              </p>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                {activeTab === "settings"
                  ? "Company Profile & MoMo Pay Settings"
                  : activeTab === "events"
                    ? "Event Organizer Emails"
                    : "Ticket Scanner & Verification"}
              </h1>
              <p className="text-slate-300 text-sm sm:text-base mt-1.5">
                {activeTab === "settings"
                  ? "Configure your company name, MoMo Pay checkout details, and authorized team organizer emails."
                  : activeTab === "events"
                    ? "Assign gate staff emails per event or inherit organizer emails from your company profile."
                    : "Verify QR passes against live database registration and payment records for your events."}
              </p>
            </div>

            {activeTab === "scanner" && (
              <div className="w-full lg:w-80">
                <label
                  htmlFor="organizer-event-select"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5"
                >
                  Filter by Event
                </label>
                <select
                  id="organizer-event-select"
                  value={selectedEventId}
                  onChange={(e) => void handleEventFilterChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:ring-2 focus:ring-blue-400 outline-none"
                >
                  <option value="">All Your Events</option>
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Workspace Navigation Tabs */}
          <div className="flex flex-wrap gap-2 mt-7 border-t border-white/10 pt-5">
            <button
              type="button"
              onClick={() => setActiveTab("scanner")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors ${
                activeTab === "scanner"
                  ? "bg-primary text-white"
                  : "bg-white/10 text-slate-300 hover:bg-white/15 hover:text-white"
              }`}
            >
              <QrCode className="w-4 h-4" />
              QR Ticket Scanner
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("events")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors ${
                activeTab === "events"
                  ? "bg-primary text-white"
                  : "bg-white/10 text-slate-300 hover:bg-white/15 hover:text-white"
              }`}
            >
              <UserPlus className="w-4 h-4" />
              Event Organizer Emails ({events.length})
            </button>
            {(isPlatformStaff || companies.length > 0 || initialTab === "settings") && (
              <button
                type="button"
                onClick={() => setActiveTab("settings")}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors ${
                  activeTab === "settings"
                    ? "bg-primary text-white"
                    : "bg-white/10 text-slate-300 hover:bg-white/15 hover:text-white"
                }`}
              >
                <Building2 className="w-4 h-4" />
                Company Profile Settings
              </button>
            )}
          </div>

          {/* Live Attendance Metrics (Scanner Tab) */}
          {activeTab === "scanner" && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
              <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                <div className="flex items-center gap-2 text-xs text-slate-400 font-semibold">
                  <Ticket className="w-3.5 h-3.5 text-blue-300" />
                  Confirmed Passes
                </div>
                <p className="text-2xl font-extrabold text-white mt-1 tabular-nums">
                  {loadingEvents ? "…" : stats.confirmed}
                </p>
              </div>
              <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                <div className="flex items-center gap-2 text-xs text-slate-400 font-semibold">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                  Checked In
                </div>
                <p className="text-2xl font-extrabold text-emerald-300 mt-1 tabular-nums">
                  {loadingEvents ? "…" : stats.checkedIn}
                </p>
              </div>
              <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                <div className="flex items-center gap-2 text-xs text-slate-400 font-semibold">
                  <Users className="w-3.5 h-3.5 text-slate-300" />
                  Awaiting Arrival
                </div>
                <p className="text-2xl font-extrabold text-white mt-1 tabular-nums">
                  {loadingEvents ? "…" : stats.remaining}
                </p>
              </div>
              <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                <div className="flex items-center gap-2 text-xs text-slate-400 font-semibold">
                  <Clock className="w-3.5 h-3.5 text-amber-300" />
                  Pending Payment/Review
                </div>
                <p className="text-2xl font-extrabold text-amber-200 mt-1 tabular-nums">
                  {loadingEvents ? "…" : stats.pending}
                </p>
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {activeTab === "scanner" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Live QR Scanner */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200/80 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    Auto Check-In on Valid Scan
                  </p>
                  <p className="text-xs text-slate-500">
                    Automatically mark valid confirmed tickets as checked in at
                    entry
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoCheckIn}
                    onChange={(e) => setAutoCheckIn(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary" />
                </label>
              </div>

              <QrScannerPanel
                onDetect={(val) => void runVerifyTicket(val)}
                verifying={verifying}
              />
            </div>

            {/* Right: Verification Result & Recent Activity */}
            <div className="lg:col-span-5 space-y-6">
              {verifyError && (
                <div
                  role="alert"
                  className="p-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-700"
                >
                  {verifyError}
                </div>
              )}

              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-slate-950">
                    Verification Result
                  </h2>
                  {result?.tokenVerified && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                      <ShieldCheck className="w-3 h-3" />
                      Signed QR
                    </span>
                  )}
                </div>

                {!result ? (
                  <div className="p-8 text-center text-sm text-slate-500">
                    Scan an attendee&apos;s QR code or enter a Registration ID to
                    verify ticket validity against the database.
                  </div>
                ) : (
                  <div className="p-6 space-y-5">
                    <div
                      className={`p-4 rounded-xl border flex items-start gap-3 ${
                        result.verdict === "checked_in" ||
                        result.verdict === "valid"
                          ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                          : result.verdict === "already_checked_in"
                            ? "bg-amber-50 border-amber-200 text-amber-900"
                            : "bg-red-50 border-red-200 text-red-900"
                      }`}
                    >
                      {result.verdict === "checked_in" ||
                      result.verdict === "valid" ? (
                        <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                      ) : result.verdict === "already_checked_in" ? (
                        <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
                      ) : result.verdict === "invalid_token" ? (
                        <ShieldAlert className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
                      )}

                      <div>
                        <p className="text-xs font-extrabold uppercase tracking-wider">
                          {result.verdict.replace(/_/g, " ")}
                        </p>
                        <p className="text-sm font-medium mt-0.5">
                          {result.message}
                        </p>
                      </div>
                    </div>

                    {result.ticket && (
                      <div className="space-y-2.5 text-sm">
                        <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                          <span className="text-slate-500">Attendee</span>
                          <span className="font-bold text-slate-950 text-right">
                            {result.ticket.attendeeName}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                          <span className="text-slate-500">Email</span>
                          <span className="text-slate-800 truncate">
                            {result.ticket.attendeeEmail}
                          </span>
                        </div>
                        {result.ticket.event && (
                          <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                            <span className="text-slate-500">Event</span>
                            <span className="font-semibold text-slate-900 text-right">
                              {result.ticket.event.title}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                          <span className="text-slate-500">Ticket Tier</span>
                          <span className="font-semibold text-slate-900">
                            {result.ticket.ticketName}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                          <span className="text-slate-500">DB Status</span>
                          <span className="font-semibold uppercase text-xs text-slate-800">
                            {result.ticket.status.replace(/_/g, " ")}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                          <span className="text-slate-500">Amount</span>
                          <span className="font-bold text-slate-950 tabular-nums">
                            {result.ticket.amount > 0
                              ? `${result.ticket.amount.toLocaleString()} ${result.ticket.currency}`
                              : "FREE"}
                          </span>
                        </div>
                        {result.ticket.checkedInAt && (
                          <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                            <span className="text-slate-500">Checked In At</span>
                            <span className="font-semibold text-slate-900">
                              {formatTimestamp(result.ticket.checkedInAt)}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between gap-4 py-2">
                          <span className="text-slate-500">Registration ID</span>
                          <span className="font-mono text-xs text-slate-700">
                            {result.ticket.registrationId}
                          </span>
                        </div>
                      </div>
                    )}

                    {result.ticket && (
                      <div className="flex flex-wrap gap-2.5 pt-2">
                        {result.verdict === "valid" && (
                          <button
                            type="button"
                            onClick={() =>
                              void runVerifyTicket(
                                lastQrValue || result.ticket!.registrationId,
                                "check_in",
                              )
                            }
                            disabled={verifying}
                            className="flex-1 py-2.5 px-4 rounded-xl bg-primary text-white text-xs sm:text-sm font-semibold hover:bg-blue-700 transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-50"
                          >
                            <UserCheck className="w-4 h-4" />
                            Admit &amp; Check In
                          </button>
                        )}

                        {(result.verdict === "checked_in" ||
                          result.verdict === "already_checked_in") && (
                          <button
                            type="button"
                            onClick={() =>
                              void runVerifyTicket(
                                lastQrValue || result.ticket!.registrationId,
                                "undo_check_in",
                              )
                            }
                            disabled={verifying}
                            className="py-2.5 px-4 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors inline-flex items-center gap-1.5 disabled:opacity-50"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Undo Check-In
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Recent Check-Ins */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-slate-950">
                    Recent Check-Ins
                  </h2>
                  <span className="text-xs font-semibold text-slate-500">
                    Latest {recentCheckIns.length}
                  </span>
                </div>

                {recentCheckIns.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500">
                    No attendees checked in yet for this filter.
                  </div>
                ) : (
                  <ul className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
                    {recentCheckIns.map((item) => (
                      <li
                        key={item.registrationId}
                        className="px-6 py-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 truncate">
                            {item.attendeeName}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {item.ticketName} · {item.eventTitle}
                          </p>
                        </div>
                        <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded-lg shrink-0 inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatTimestamp(item.checkedInAt)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === "events" && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
              <h2 className="text-lg font-extrabold text-slate-950">
                Manage Organizer Emails Per Event
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Every event automatically grants organizer scanner &amp; payment
                notification access to the organizing company&apos;s primary and
                team emails. Add event-specific emails below if you want extra
                gate staff or partners to check in attendees for a single event.
              </p>
            </div>

            {events.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center text-sm text-slate-500">
                No published events found for your organizer account.
              </div>
            ) : (
              <div className="space-y-5">
                {events.map((ev) => {
                  const draftEmails = eventEmailDrafts[ev.id] ?? [];
                  const companyEmails = ev.companyOrganizerEmails ?? [];
                  const statusFeedback = eventSaveMsg[ev.id];
                  const isSaving = savingEventId === ev.id;

                  return (
                    <section
                      key={ev.id}
                      className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-extrabold text-slate-950">
                              {ev.title}
                            </h3>
                            {ev.organizerName && (
                              <span className="text-xs font-semibold text-primary bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-md">
                                {ev.organizerName}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 mt-1">
                            {ev.dateLabel || "Date TBA"}
                            {ev.location ? ` · ${ev.location}` : ""}
                          </p>
                        </div>

                        <Link
                          href={`/events/${ev.slug}`}
                          className="text-xs font-semibold text-primary hover:underline"
                        >
                          View Event &rarr;
                        </Link>
                      </div>

                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                          Inherited from Company Profile
                        </p>
                        {companyEmails.length === 0 ? (
                          <p className="text-xs text-slate-500">
                            No company emails set yet — configure them under
                            Company Profile Settings.
                          </p>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {companyEmails.map((emailAddr) => (
                              <span
                                key={emailAddr}
                                className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200"
                              >
                                <Mail className="w-3 h-3 text-slate-500" />
                                {emailAddr}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {ev.canManageAccess ? (
                        <div className="pt-2 space-y-3">
                          <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                            Event-Specific Organizer Emails
                          </p>

                          <div className="flex flex-wrap gap-2">
                            {draftEmails.length === 0 ? (
                              <span className="text-xs text-slate-500">
                                Using company emails only (no event-specific
                                additions).
                              </span>
                            ) : (
                              draftEmails.map((addr) => (
                                <span
                                  key={addr}
                                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg bg-blue-50 text-blue-900 border border-blue-200"
                                >
                                  {addr}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleRemoveEventEmail(ev.id, addr)
                                    }
                                    aria-label={`Remove ${addr}`}
                                    className="text-blue-700 hover:text-red-600"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </span>
                              ))
                            )}
                          </div>

                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="email"
                              value={eventEmailInputs[ev.id] || ""}
                              onChange={(e) =>
                                setEventEmailInputs((prev) => ({
                                  ...prev,
                                  [ev.id]: e.target.value,
                                }))
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  handleAddEventEmail(ev.id);
                                }
                              }}
                              placeholder="gate-staff@company.com"
                              className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => handleAddEventEmail(ev.id)}
                              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-800 text-xs font-semibold hover:bg-slate-50 inline-flex items-center justify-center gap-1.5"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              Add Email
                            </button>
                            <button
                              type="button"
                              disabled={isSaving}
                              onClick={() =>
                                void handleSaveEventOrganizerEmails(ev.id)
                              }
                              className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50 inline-flex items-center justify-center gap-1.5"
                            >
                              {isSaving ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Save className="w-3.5 h-3.5" />
                              )}
                              Save Event Emails
                            </button>
                            {draftEmails.length > 0 && (
                              <button
                                type="button"
                                disabled={isSaving}
                                onClick={() =>
                                  void handleSaveEventOrganizerEmails(ev.id, [])
                                }
                                className="px-3.5 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 disabled:opacity-50"
                              >
                                Use Company Emails Only
                              </button>
                            )}
                          </div>

                          {statusFeedback && (
                            <p
                              className={`text-xs font-medium ${
                                statusFeedback.type === "success"
                                  ? "text-emerald-700"
                                  : "text-red-600"
                              }`}
                            >
                              {statusFeedback.text}
                            </p>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500 pt-1">
                          You have gate scanner access for this event. Only the
                          organizing company can modify event organizer emails.
                        </p>
                      )}
                    </section>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === "settings" && (
          <div className="max-w-3xl mx-auto space-y-6">
            {loadingCompanies ? (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-10 flex items-center justify-center gap-3 text-sm text-slate-600">
                <Loader2 className="w-5 h-5 animate-spin text-primary" />
                Verifying company profile permissions...
              </div>
            ) : companyAccessDenied ||
              companies.length === 0 ||
              !selectedCompanyId ||
              !isAuthorizedForCompany(selectedCompanyId) ? (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center mx-auto">
                  <Lock className="w-5 h-5 text-red-600" />
                </div>
                <h2 className="text-lg font-bold text-slate-950">
                  Company Profile Access Restricted
                </h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  {companyAccessDenied ||
                    "Your signed-in account does not have permission to view or edit settings for this company. Only the company's primary email or listed team organizer emails can access company settings."}
                </p>
                <div className="pt-2 flex flex-wrap justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setActiveTab("scanner")}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    Return to QR Scanner
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-blue-700"
                  >
                    Switch Account
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSaveCompanyProfile}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden"
              >
                <div className="px-6 py-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-950">
                      Company Profile &amp; Payout Settings
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Each company manages its own MoMo Pay code, account name,
                      and authorized organizer emails.
                    </p>
                  </div>

                  {companies.length > 1 && (
                    <div className="w-full sm:w-64">
                      <select
                        aria-label="Select company"
                        value={selectedCompanyId}
                        onChange={(e) => {
                          const chosen = companies.find(
                            (c) => c.id === e.target.value,
                          );
                          if (chosen && isAuthorizedForCompany(chosen.id)) {
                            hydrateCompanyForm(chosen);
                          }
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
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

                <div className="p-6 space-y-6">
                  {companyStatusMsg && (
                    <div
                      role={
                        companyStatusMsg.type === "error" ? "alert" : "status"
                      }
                      className={`p-4 rounded-xl border text-sm flex items-start gap-2.5 ${
                        companyStatusMsg.type === "success"
                          ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                          : "bg-red-50 border-red-200 text-red-700"
                      }`}
                    >
                      {companyStatusMsg.type === "success" ? (
                        <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      )}
                      <span>{companyStatusMsg.text}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="company-name"
                        className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5"
                      >
                        Company Name *
                      </label>
                      <input
                        id="company-name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={120}
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="Your Company Ltd"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="company-email"
                        className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5"
                      >
                        Primary Company Email
                      </label>
                      <input
                        id="company-email"
                        type="email"
                        value={companyEmail}
                        onChange={(e) => setCompanyEmail(e.target.value)}
                        placeholder="hello@company.com"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                      />
                    </div>
                  </div>

                  {/* MoMo Pay Settings */}
                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-5 space-y-4">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-950">
                      <Smartphone className="w-4 h-4 text-primary" />
                      MoMo Pay Settings (for Event Ticket Checkout)
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="momo-pay-code"
                          className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5"
                        >
                          MoMo Pay Code
                        </label>
                        <input
                          id="momo-pay-code"
                          type="text"
                          maxLength={40}
                          value={momoPayCode}
                          onChange={(e) => setMomoPayCode(e.target.value)}
                          placeholder="e.g. 123456"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-mono text-slate-900 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="momo-pay-name"
                          className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5"
                        >
                          MoMo Pay Registered Name
                        </label>
                        <input
                          id="momo-pay-name"
                          type="text"
                          maxLength={120}
                          value={momoPayName}
                          onChange={(e) => setMomoPayName(e.target.value)}
                          placeholder={companyName || "Registered MoMo Business Name"}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                        />
                      </div>
                    </div>

                    {momoPayCode.trim() && (
                      <div className="p-3.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-700 flex flex-wrap items-center justify-between gap-2">
                        <span>
                          Checkout Preview: Send ticket total to MoMo Pay code{" "}
                          <strong className="font-mono text-slate-950">
                            {momoPayCode.trim()}
                          </strong>
                        </span>
                        <span className="font-semibold text-slate-900">
                          {momoPayName.trim() || companyName.trim() || "Company"}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Company Organizer Emails */}
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                        Company Organizer Emails
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Team emails added here can sign in to scan QR tickets
                        for all events hosted by{" "}
                        <strong>{companyName || "this company"}</strong> and
                        receive manual payment verification alerts.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {companyOrganizerEmails.length === 0 ? (
                        <span className="text-xs text-slate-500">
                          No additional team emails added yet (primary company
                          email still has full access).
                        </span>
                      ) : (
                        companyOrganizerEmails.map((addr) => (
                          <span
                            key={addr}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 border border-slate-200"
                          >
                            <Mail className="w-3 h-3 text-slate-500" />
                            {addr}
                            <button
                              type="button"
                              onClick={() =>
                                handleRemoveCompanyOrganizerEmail(addr)
                              }
                              aria-label={`Remove ${addr}`}
                              className="text-slate-500 hover:text-red-600"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </span>
                        ))
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="email"
                        value={newCompanyEmail}
                        onChange={(e) => setNewCompanyEmail(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddCompanyOrganizerEmail();
                          }
                        }}
                        placeholder="team-member@company.com"
                        className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleAddCompanyOrganizerEmail}
                        className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-xs font-semibold hover:bg-slate-50 inline-flex items-center justify-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add Team Email
                      </button>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={savingCompany}
                      className="px-6 py-3 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors inline-flex items-center gap-2"
                    >
                      {savingCompany ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Save className="w-4 h-4" />
                      )}
                      {savingCompany ? "Saving..." : "Save Company Settings"}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
