"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Plus,
  Search,
  Send,
  Trash2,
  Users,
  X,
} from "lucide-react";
import type {
  ApplicationStatus,
  CompanyOpportunityItem,
  OpportunityApplicationItem,
} from "./types";

interface OpportunitiesManagementSectionProps {
  companyId: string;
  defaultLocation: string | null;
  defaultEmail: string | null;
}

const OPPORTUNITY_TYPES = [
  "Job",
  "Internship",
  "Tender",
  "Grant",
  "Other",
] as const;

export default function OpportunitiesManagementSection({
  companyId,
  defaultLocation,
  defaultEmail,
}: OpportunitiesManagementSectionProps) {
  const [opportunities, setOpportunities] = useState<CompanyOpportunityItem[]>(
    [],
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [showEditor, setShowEditor] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [cloningId, setCloningId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Applications Drawer / Panel
  const [viewingOpp, setViewingOpp] = useState<CompanyOpportunityItem | null>(
    null,
  );
  const [applications, setApplications] = useState<
    OpportunityApplicationItem[]
  >([]);
  const [loadingApps, setLoadingApps] = useState(false);
  const [exportingCsv, setExportingCsv] = useState(false);
  const [appSearch, setAppSearch] = useState("");
  const [appStatusFilter, setAppStatusFilter] = useState<string>("all");
  const [appPage, setAppPage] = useState(1);
  const [appPagination, setAppPagination] = useState({
    page: 1,
    limit: 50,
    total: 0,
    totalPages: 1,
  });
  const [appStatusCounts, setAppStatusCounts] = useState<
    Record<string, number>
  >({
    all: 0,
    new: 0,
    shortlisted: 0,
    interview: 0,
    hired: 0,
    rejected: 0,
  });

  // Per-applicant inline review state
  const [appDrafts, setAppDrafts] = useState<
    Record<
      string,
      {
        status: ApplicationStatus;
        reviewer_notes: string;
        notifyCandidate: boolean;
        customMessage: string;
      }
    >
  >({});
  const [savingAppId, setSavingAppId] = useState<string | null>(null);

  // Batch applicant broadcast state
  const [showBroadcast, setShowBroadcast] = useState(false);
  const [broadcastTargetStatus, setBroadcastTargetStatus] = useState("all");
  const [broadcastSubject, setBroadcastSubject] = useState("");
  const [broadcastMessage, setBroadcastMessage] = useState("");
  const [sendingBroadcast, setSendingBroadcast] = useState(false);
  const [nowMs] = useState(() => Date.now());

  const [form, setForm] = useState({
    title: "",
    type: "Job" as CompanyOpportunityItem["type"],
    status: "published",
    location: defaultLocation || "Kigali, Rwanda",
    salary: "",
    apply_mode: "internal" as "internal" | "external",
    application_link: "",
    application_method: "dashboard" as "dashboard" | "email",
    contact_email: defaultEmail || "",
    expires_at: "",
    tags: "",
    description: "",
    full_description: "",
    requirements: "",
    benefits: "",
    seo_description: "",
    bestCandidate: "",
    winningTips: "",
  });

  const loadOpportunities = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/companies/manage/opportunities?companyId=${encodeURIComponent(
          companyId,
        )}`,
        { credentials: "include", cache: "no-store" },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to load opportunities.");
      }
      setOpportunities(data.opportunities || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load opportunities.",
      );
    } finally {
      setLoading(false);
    }
  }, [companyId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadOpportunities();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadOpportunities]);

  const resetForm = () => {
    setEditingId(null);
    setForm({
      title: "",
      type: "Job",
      status: "published",
      location: defaultLocation || "Kigali, Rwanda",
      salary: "",
      apply_mode: "internal",
      application_link: "",
      application_method: "dashboard",
      contact_email: defaultEmail || "",
      expires_at: "",
      tags: "",
      description: "",
      full_description: "",
      requirements: "",
      benefits: "",
      seo_description: "",
      bestCandidate: "",
      winningTips: "",
    });
  };

  const openCreate = () => {
    resetForm();
    setShowEditor(true);
    setFeedback(null);
  };

  const openEdit = (opp: CompanyOpportunityItem) => {
    const isExternal =
      opp.application_link &&
      opp.application_link !== "apply" &&
      /^https?:\/\//i.test(opp.application_link);

    setEditingId(opp.id);
    setForm({
      title: opp.title,
      type: opp.type || "Job",
      status: opp.status || "published",
      location: opp.location || "Kigali, Rwanda",
      salary: opp.salary || "",
      apply_mode: isExternal ? "external" : "internal",
      application_link: isExternal ? opp.application_link || "" : "",
      application_method: opp.application_method || "dashboard",
      contact_email: opp.contact_email || defaultEmail || "",
      expires_at: opp.expires_at ? opp.expires_at.slice(0, 10) : "",
      tags: (opp.tags || []).join(", "),
      description: opp.description || "",
      full_description: opp.full_description || "",
      requirements: opp.requirements || "",
      benefits: opp.benefits || "",
      seo_description: opp.seo_description || "",
      bestCandidate: opp.hints?.bestCandidate || "",
      winningTips: (opp.hints?.winningTips || []).join("\n"),
    });
    setShowEditor(true);
    setViewingOpp(null);
    setFeedback(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const payload = {
      companyId,
      title: form.title.trim(),
      type: form.type,
      status: form.status,
      location: form.location.trim(),
      salary: form.salary.trim(),
      apply_mode: form.apply_mode,
      application_link: form.application_link.trim(),
      application_method: form.application_method,
      contact_email: form.contact_email.trim(),
      expires_at: form.expires_at ? `${form.expires_at}T23:59:59Z` : null,
      tags: form.tags,
      description: form.description.trim(),
      full_description: form.full_description.trim(),
      requirements: form.requirements.trim(),
      benefits: form.benefits.trim(),
      seo_description: form.seo_description.trim(),
      hints: {
        bestCandidate: form.bestCandidate.trim(),
        winningTips: form.winningTips
          .split(/\n+/)
          .map((t) => t.trim())
          .filter(Boolean),
      },
    };

    try {
      const url = editingId
        ? `/api/companies/manage/opportunities/${editingId}`
        : "/api/companies/manage/opportunities";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to save opportunity.");
      }

      setShowEditor(false);
      resetForm();
      await loadOpportunities();
      setFeedback({
        type: "success",
        text: editingId
          ? "Opportunity updated."
          : "Opportunity published under your company.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Save failed.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (oppId: string) => {
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/companies/manage/opportunities/${oppId}?companyId=${encodeURIComponent(
          companyId,
        )}`,
        {
          method: "DELETE",
          headers: { "X-Requested-With": "XMLHttpRequest" },
          credentials: "include",
        },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete opportunity.");
      }
      setConfirmDeleteId(null);
      if (viewingOpp?.id === oppId) setViewingOpp(null);
      await loadOpportunities();
      setFeedback({ type: "success", text: "Opportunity deleted." });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Delete failed.",
      });
    }
  };

  const handleDuplicate = async (oppId: string) => {
    setCloningId(oppId);
    setFeedback(null);
    try {
      const res = await fetch("/api/companies/manage/opportunities", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
        credentials: "include",
        body: JSON.stringify({
          companyId,
          duplicateFromId: oppId,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Could not duplicate opportunity.");
      }
      await loadOpportunities();
      if (data.opportunity) {
        openEdit(data.opportunity as CompanyOpportunityItem);
      }
      setFeedback({
        type: "success",
        text: "Opportunity cloned as draft. Review details before publishing.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Duplication failed.",
      });
    } finally {
      setCloningId(null);
    }
  };

  const fetchApplications = useCallback(
    async (
      oppId: string,
      opts?: { page?: number; status?: string; q?: string },
    ) => {
      setLoadingApps(true);
      try {
        const params = new URLSearchParams({
          companyId,
          appPage: String(opts?.page ?? appPage),
          appLimit: "25",
          appStatus: opts?.status ?? appStatusFilter,
        });
        const q = (opts?.q ?? appSearch).trim();
        if (q) params.set("appQ", q);

        const res = await fetch(
          `/api/companies/manage/opportunities/${oppId}?${params.toString()}`,
          { credentials: "include", cache: "no-store" },
        );
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || "Failed to load applications.");
        }
        const apps = (data.applications || []) as OpportunityApplicationItem[];
        setApplications(apps);
        if (data.statusCounts) setAppStatusCounts(data.statusCounts);
        if (data.pagination) setAppPagination(data.pagination);

        setAppDrafts((prev) => {
          const next = { ...prev };
          for (const a of apps) {
            const st = (a.status || "new") as ApplicationStatus;
            next[a.id] = {
              status: st,
              reviewer_notes: a.reviewer_notes || "",
              notifyCandidate: false,
              customMessage: prev[a.id]?.customMessage || "",
            };
          }
          return next;
        });
      } catch (err) {
        setFeedback({
          type: "error",
          text:
            err instanceof Error ? err.message : "Could not load applicants.",
        });
      } finally {
        setLoadingApps(false);
      }
    },
    [appPage, appSearch, appStatusFilter, companyId],
  );

  const openApplications = async (opp: CompanyOpportunityItem) => {
    setViewingOpp(opp);
    setShowEditor(false);
    setShowBroadcast(false);
    setAppPage(1);
    setAppStatusFilter("all");
    setAppSearch("");
    await fetchApplications(opp.id, { page: 1, status: "all", q: "" });
  };

  useEffect(() => {
    if (!viewingOpp) return;
    const timer = setTimeout(() => {
      void fetchApplications(viewingOpp.id);
    }, 240);
    return () => clearTimeout(timer);
  }, [viewingOpp, appPage, appStatusFilter, appSearch, fetchApplications]);

  const handleSaveApplicantReview = async (appId: string) => {
    if (!viewingOpp) return;
    const draft = appDrafts[appId];
    if (!draft) return;

    setSavingAppId(appId);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/companies/manage/opportunities/${viewingOpp.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "X-Requested-With": "XMLHttpRequest",
          },
          credentials: "include",
          body: JSON.stringify({
            companyId,
            section: "application_status",
            applicationId: appId,
            status: draft.status,
            reviewer_notes: draft.reviewer_notes,
            notifyCandidate: draft.notifyCandidate,
            customMessage: draft.customMessage,
          }),
        },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Could not save application review.");
      }

      await fetchApplications(viewingOpp.id);
      const emailInfo = data.emailed
        ? " Candidate notified via email."
        : data.warning
          ? ` ${data.warning}`
          : "";
      setFeedback({
        type: "success",
        text: `Applicant status updated to ${draft.status}.${emailInfo}`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save review.",
      });
    } finally {
      setSavingAppId(null);
    }
  };

  const handleExportApplicantsCsv = async () => {
    if (!viewingOpp) return;
    setExportingCsv(true);
    try {
      const params = new URLSearchParams({
        companyId,
        exportCsv: "1",
        appStatus: appStatusFilter,
      });
      if (appSearch.trim()) params.set("appQ", appSearch.trim());
      const res = await fetch(
        `/api/companies/manage/opportunities/${viewingOpp.id}?${params.toString()}`,
        { credentials: "include", cache: "no-store" },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Could not export applicants.");
      }
      const rows = (data.applications || []) as OpportunityApplicationItem[];
      if (rows.length === 0) return;

      const sanitizeCsvCell = (val: unknown): string => {
        const str = String(val ?? "");
        const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
        return `"${safe.replace(/"/g, '""')}"`;
      };

      const headers = [
        "Applicant Name",
        "Email",
        "Phone",
        "Location",
        "Status",
        "Reviewer Notes",
        "Reviewed By",
        "Resume URL",
        "Proposal URL",
        "Submitted At",
      ];
      const csvRows = rows.map((a) => [
        a.name || a.company_name || "Applicant",
        a.email || a.tender_email || "",
        a.phone || "",
        a.location || "",
        a.status || "new",
        a.reviewer_notes || "",
        a.reviewed_by || "",
        a.resume_url || "",
        a.proposal_url || "",
        a.created_at,
      ]);

      const csvContent =
        "\uFEFF" +
        [headers, ...csvRows]
          .map((row) => row.map(sanitizeCsvCell).join(","))
          .join("\r\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${viewingOpp.slug || "opportunity"}-applicants.csv`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "CSV export failed.",
      });
    } finally {
      setExportingCsv(false);
    }
  };

  const handleBroadcastApplicants = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!viewingOpp) return;
    setSendingBroadcast(true);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/companies/manage/opportunities/${viewingOpp.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "X-Requested-With": "XMLHttpRequest",
          },
          credentials: "include",
          body: JSON.stringify({
            companyId,
            section: "broadcast_applicants",
            targetStatus: broadcastTargetStatus,
            subject: broadcastSubject.trim(),
            message: broadcastMessage.trim(),
          }),
        },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Could not send candidate emails.");
      }
      setBroadcastSubject("");
      setBroadcastMessage("");
      setShowBroadcast(false);
      setFeedback({
        type: "success",
        text: `Applicant update emailed via comms worker to ${data.recipientCount || 0} candidate(s).`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Broadcast failed.",
      });
    } finally {
      setSendingBroadcast(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold text-slate-950">
            Company Opportunities &amp; Hiring
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Post job openings, internships, tenders, or grants and review
            candidates who apply to your company.
          </p>
        </div>

        <button
          type="button"
          onClick={() => (showEditor ? setShowEditor(false) : openCreate())}
          className="px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-blue-700 inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          {showEditor ? "Close Form" : "Post Opportunity"}
        </button>
      </div>

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`p-4 rounded-xl border text-sm font-medium flex items-center gap-2 ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {feedback.type === "success" && (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Opportunity Create/Edit Editor */}
      {showEditor && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-base font-extrabold text-slate-950">
              {editingId ? "Edit Opportunity" : "Post New Opportunity"}
            </h3>
            <button
              type="button"
              onClick={() => {
                setShowEditor(false);
                resetForm();
              }}
              className="text-slate-400 hover:text-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Opportunity Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) =>
                  setForm((p) => ({ ...p, title: e.target.value }))
                }
                placeholder="e.g. Senior Full-Stack Engineer"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Type
              </label>
              <select
                value={form.type}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    type: e.target.value as CompanyOpportunityItem["type"],
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white outline-none focus:border-primary"
              >
                {OPPORTUNITY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((p) => ({ ...p, status: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white outline-none focus:border-primary"
              >
                <option value="published">Published (Accepting Applications)</option>
                <option value="draft">Draft (Hidden)</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Location *
              </label>
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) =>
                  setForm((p) => ({ ...p, location: e.target.value }))
                }
                placeholder="Kigali, Rwanda (Hybrid)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Compensation / Salary / Budget (optional)
              </label>
              <input
                type="text"
                value={form.salary}
                onChange={(e) =>
                  setForm((p) => ({ ...p, salary: e.target.value }))
                }
                placeholder="e.g. $1,500 - $2,200 / month"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Application Flow
              </label>
              <select
                value={form.apply_mode}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    apply_mode: e.target.value as "internal" | "external",
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white outline-none focus:border-primary"
              >
                <option value="internal">
                  Collect Applications on Techinika
                </option>
                <option value="external">Redirect to External Link</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Deadline / Expiry Date
              </label>
              <input
                type="date"
                value={form.expires_at}
                onChange={(e) =>
                  setForm((p) => ({ ...p, expires_at: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
              />
            </div>

            {form.apply_mode === "external" ? (
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  External Application URL *
                </label>
                <input
                  type="url"
                  required
                  value={form.application_link}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      application_link: e.target.value,
                    }))
                  }
                  placeholder="https://company.com/careers/apply"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                />
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Application Delivery Preference
                  </label>
                  <select
                    value={form.application_method}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        application_method: e.target.value as
                          | "dashboard"
                          | "email",
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white outline-none focus:border-primary"
                  >
                    <option value="dashboard">
                      Dashboard + Email Notification
                    </option>
                    <option value="email">Direct Email + Dashboard Record</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Hiring Contact Email
                  </label>
                  <input
                    type="email"
                    value={form.contact_email}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        contact_email: e.target.value,
                      }))
                    }
                    placeholder="jobs@company.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                  />
                </div>
              </>
            )}

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Skills / Tags (comma-separated)
              </label>
              <input
                type="text"
                value={form.tags}
                onChange={(e) =>
                  setForm((p) => ({ ...p, tags: e.target.value }))
                }
                placeholder="TypeScript, Next.js, Remote, Engineering"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Short Summary *
              </label>
              <textarea
                rows={2}
                required
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="Concise summary shown in listings..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Full Role / Tender Description
              </label>
              <textarea
                rows={5}
                value={form.full_description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, full_description: e.target.value }))
                }
                placeholder="Detailed responsibilities, deliverables, and context..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Requirements
              </label>
              <textarea
                rows={3}
                value={form.requirements}
                onChange={(e) =>
                  setForm((p) => ({ ...p, requirements: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Benefits &amp; Perks
              </label>
              <textarea
                rows={3}
                value={form.benefits}
                onChange={(e) =>
                  setForm((p) => ({ ...p, benefits: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Ideal Candidate Note
              </label>
              <input
                type="text"
                value={form.bestCandidate}
                onChange={(e) =>
                  setForm((p) => ({ ...p, bestCandidate: e.target.value }))
                }
                placeholder="What stands out to your team?"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Applicant Winning Tips (one per line)
              </label>
              <textarea
                rows={2}
                value={form.winningTips}
                onChange={(e) =>
                  setForm((p) => ({ ...p, winningTips: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setShowEditor(false);
                resetForm();
              }}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-blue-700 inline-flex items-center gap-2 disabled:opacity-50"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {editingId ? "Save Changes" : "Publish Opportunity"}
            </button>
          </div>
        </form>
      )}

      {/* Applications Drawer / Card */}
      {viewingOpp && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                Submitted Applications
              </p>
              <h3 className="text-base font-extrabold text-slate-950">
                {viewingOpp.title}
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowBroadcast((v) => !v)}
                className="px-3 py-1.5 rounded-lg bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 inline-flex items-center gap-1.5"
              >
                <Mail className="w-3.5 h-3.5" />
                {showBroadcast ? "Close Email Panel" : "Email Applicants"}
              </button>
              <button
                type="button"
                onClick={() => void handleExportApplicantsCsv()}
                disabled={exportingCsv || appStatusCounts.all === 0}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 disabled:opacity-40"
              >
                {exportingCsv ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                Export CSV
              </button>
              <button
                type="button"
                onClick={() => setViewingOpp(null)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close Applicants
              </button>
            </div>
          </div>

          {showBroadcast && (
            <form
              onSubmit={handleBroadcastApplicants}
              className="p-5 bg-slate-50 border-b border-slate-200 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-extrabold text-slate-950">
                  Batch Email Applicants (via Comms Worker)
                </p>
                <select
                  value={broadcastTargetStatus}
                  onChange={(e) => setBroadcastTargetStatus(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold outline-none"
                >
                  <option value="all">
                    All Applicants ({appStatusCounts.all || 0})
                  </option>
                  <option value="new">New ({appStatusCounts.new || 0})</option>
                  <option value="shortlisted">
                    Shortlisted ({appStatusCounts.shortlisted || 0})
                  </option>
                  <option value="interview">
                    Interview ({appStatusCounts.interview || 0})
                  </option>
                  <option value="hired">
                    Hired ({appStatusCounts.hired || 0})
                  </option>
                  <option value="rejected">
                    Rejected ({appStatusCounts.rejected || 0})
                  </option>
                </select>
              </div>
              <input
                type="text"
                required
                minLength={3}
                maxLength={180}
                value={broadcastSubject}
                onChange={(e) => setBroadcastSubject(e.target.value)}
                placeholder="Email subject (e.g. Next steps for your application)"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs outline-none focus:border-primary"
              />
              <textarea
                rows={4}
                required
                minLength={10}
                maxLength={8000}
                value={broadcastMessage}
                onChange={(e) => setBroadcastMessage(e.target.value)}
                placeholder="Write your update or interview instructions..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs outline-none focus:border-primary"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowBroadcast(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sendingBroadcast}
                  className="px-4 py-1.5 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-blue-700 inline-flex items-center gap-1.5 disabled:opacity-50"
                >
                  {sendingBroadcast ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  Send Batch Email
                </button>
              </div>
            </form>
          )}

          {/* Filter & Search Bar */}
          <div className="px-5 py-3.5 bg-slate-50/70 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ["all", "All"],
                  ["new", "New"],
                  ["shortlisted", "Shortlisted"],
                  ["interview", "Interview"],
                  ["hired", "Hired"],
                  ["rejected", "Rejected"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setAppStatusFilter(key);
                    setAppPage(1);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border tabular-nums transition-colors ${
                    appStatusFilter === key
                      ? "bg-slate-950 text-white border-slate-950"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {label} ({appStatusCounts[key] ?? 0})
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={appSearch}
                onChange={(e) => {
                  setAppSearch(e.target.value);
                  setAppPage(1);
                }}
                placeholder="Search name, email, notes..."
                className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs outline-none focus:border-primary"
              />
            </div>
          </div>

          {loadingApps ? (
            <div className="p-8 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
              Loading applications...
            </div>
          ) : applications.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No matching applications found.
            </div>
          ) : (
            <>
              <div className="divide-y divide-slate-100">
                {applications.map((app) => {
                  const draft = appDrafts[app.id] || {
                    status: (app.status || "new") as ApplicationStatus,
                    reviewer_notes: app.reviewer_notes || "",
                    notifyCandidate: false,
                    customMessage: "",
                  };
                  const busy = savingAppId === app.id;
                  return (
                    <div key={app.id} className="p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-bold text-slate-950">
                              {app.name || app.company_name || "Applicant"}
                            </p>
                            <span className="text-[11px] font-semibold capitalize text-primary">
                              · {app.status || "new"}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500">
                            {app.email || app.tender_email}
                            {app.phone ? ` · ${app.phone}` : ""}
                            {app.location ? ` · ${app.location}` : ""}
                          </p>
                        </div>
                        <span className="text-xs text-slate-400">
                          {new Date(app.created_at).toLocaleDateString()}
                          {app.reviewed_by
                            ? ` · Reviewed by ${app.reviewed_by}`
                            : ""}
                        </span>
                      </div>

                      {app.cover_letter && (
                        <p className="text-xs text-slate-700 whitespace-pre-line bg-slate-50 p-3 rounded-xl border border-slate-100">
                          {app.cover_letter}
                        </p>
                      )}

                      <div className="flex flex-wrap gap-3 text-xs pt-1">
                        {app.resume_url && (
                          <a
                            href={app.resume_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            Resume / CV
                          </a>
                        )}
                        {app.proposal_url && (
                          <a
                            href={app.proposal_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            Proposal Document
                          </a>
                        )}
                        {app.portfolio_links?.map((link, idx) => (
                          <a
                            key={idx}
                            href={link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-slate-600 hover:text-primary underline"
                          >
                            Portfolio {idx + 1}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ))}
                      </div>

                      {/* Applicant Review & Notification Controls */}
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2.5">
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-start">
                          <div className="md:col-span-3">
                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                              Pipeline Stage
                            </label>
                            <select
                              value={draft.status}
                              onChange={(e) =>
                                setAppDrafts((p) => ({
                                  ...p,
                                  [app.id]: {
                                    ...draft,
                                    status: e.target.value as ApplicationStatus,
                                  },
                                }))
                              }
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold outline-none focus:border-primary"
                            >
                              <option value="new">New</option>
                              <option value="shortlisted">Shortlisted</option>
                              <option value="interview">Interview</option>
                              <option value="hired">Hired</option>
                              <option value="rejected">Rejected</option>
                            </select>
                          </div>

                          <div className="md:col-span-9">
                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                              Internal Reviewer Notes
                            </label>
                            <textarea
                              rows={2}
                              value={draft.reviewer_notes}
                              onChange={(e) =>
                                setAppDrafts((p) => ({
                                  ...p,
                                  [app.id]: {
                                    ...draft,
                                    reviewer_notes: e.target.value,
                                  },
                                }))
                              }
                              placeholder="Private team evaluation notes (not sent to candidate)..."
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs outline-none focus:border-primary"
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={draft.notifyCandidate}
                              onChange={(e) =>
                                setAppDrafts((p) => ({
                                  ...p,
                                  [app.id]: {
                                    ...draft,
                                    notifyCandidate: e.target.checked,
                                  },
                                }))
                              }
                            />
                            Notify candidate via email (Comms Worker)
                          </label>

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleSaveApplicantReview(app.id)}
                            className="px-3.5 py-1.5 rounded-lg bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 inline-flex items-center gap-1.5 disabled:opacity-50"
                          >
                            {busy && (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            )}
                            Save Review
                          </button>
                        </div>

                        {draft.notifyCandidate && (
                          <input
                            type="text"
                            maxLength={2000}
                            value={draft.customMessage}
                            onChange={(e) =>
                              setAppDrafts((p) => ({
                                ...p,
                                [app.id]: {
                                  ...draft,
                                  customMessage: e.target.value,
                                },
                              }))
                            }
                            placeholder="Optional personal note to include in the status email..."
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs outline-none focus:border-primary"
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {appPagination.totalPages > 1 && (
                <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                  <span className="tabular-nums">
                    Page {appPagination.page} of {appPagination.totalPages} (
                    {appPagination.total} total)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={appPagination.page <= 1}
                      onClick={() => setAppPage((p) => Math.max(1, p - 1))}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 inline-flex items-center gap-1"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      Prev
                    </button>
                    <button
                      type="button"
                      disabled={appPagination.page >= appPagination.totalPages}
                      onClick={() =>
                        setAppPage((p) =>
                          Math.min(appPagination.totalPages, p + 1),
                        )
                      }
                      className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 inline-flex items-center gap-1"
                    >
                      Next
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700"
        >
          {error}
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-primary" />
          Loading company opportunities...
        </div>
      ) : opportunities.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center space-y-3">
          <Briefcase className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm font-bold text-slate-900">
            No opportunities posted yet
          </p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Publish your company&apos;s open roles, internships, or tenders to
            attract talent across Rwanda&apos;s tech ecosystem.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
          {opportunities.map((opp) => {
            const isExpired =
              Boolean(opp.expires_at) &&
              new Date(opp.expires_at as string).getTime() < nowMs;
            return (
              <div
                key={opp.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-extrabold text-slate-950 truncate">
                      {opp.title}
                    </h3>
                    <span className="text-[11px] font-semibold text-primary">
                      {opp.type}
                    </span>
                    <span className="text-[11px] text-slate-500 capitalize">
                      · {opp.status}
                    </span>
                    {isExpired && (
                      <span className="text-[11px] font-semibold text-amber-700">
                        · Expired
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {opp.location}
                    </span>
                    {opp.salary && <span>{opp.salary}</span>}
                    {opp.expires_at && (
                      <span>
                        Closes{" "}
                        {new Date(opp.expires_at).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 tabular-nums font-semibold text-slate-700">
                      <Users className="w-3.5 h-3.5" />
                      {opp.applicationsCount} applicants
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void openApplications(opp)}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5"
                  >
                    <Users className="w-3.5 h-3.5 text-primary" />
                    Applicants ({opp.applicationsCount})
                  </button>
                  <button
                    type="button"
                    disabled={cloningId === opp.id}
                    onClick={() => void handleDuplicate(opp.id)}
                    className="p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    title="Duplicate as draft"
                  >
                    {cloningId === opp.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(opp)}
                    className="p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
                    title="Edit opportunity"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <Link
                    href={`/opportunities/${opp.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
                    title="View public listing"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                {confirmDeleteId === opp.id ? (
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => void handleDelete(opp.id)}
                      className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600"
                    >
                      No
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(opp.id)}
                    className="p-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50"
                    title="Delete opportunity"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
