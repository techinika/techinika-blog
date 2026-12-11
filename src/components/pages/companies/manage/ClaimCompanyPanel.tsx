"use client";

import React, { useState } from "react";
import {
  Building2,
  CheckCircle2,
  Globe,
  Loader2,
  Lock,
  Mail,
  Search,
  ShieldCheck,
} from "lucide-react";
import type { ClaimableCompany, PortalUser } from "./types";

interface ClaimCompanyPanelProps {
  user: PortalUser;
  companies: ClaimableCompany[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  searching: boolean;
  onClaimed: () => Promise<void>;
}

interface WebsiteTokenData {
  mode: "website_meta" | "website_dns";
  domain: string;
  token: string;
  metaTag: string;
  dnsTxtValue: string;
  wellKnownUrl: string;
}

export default function ClaimCompanyPanel({
  user,
  companies,
  searchQuery,
  onSearchChange,
  searching,
  onClaimed,
}: ClaimCompanyPanelProps) {
  const [selected, setSelected] = useState<ClaimableCompany | null>(null);
  const [method, setMethod] = useState<
    "direct" | "email_otp" | "website_meta" | "website_dns"
  >("direct");

  const [targetEmail, setTargetEmail] = useState("");
  const [otpSentTo, setOtpSentTo] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState("");
  const [websiteToken, setWebsiteToken] = useState<WebsiteTokenData | null>(
    null,
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const selectCompany = (comp: ClaimableCompany) => {
    setSelected(comp);
    setError(null);
    setSuccessMsg(null);
    setOtpSentTo(null);
    setOtpCode("");
    setWebsiteToken(null);
    setTargetEmail("");

    if (comp.canInstantMatchEmail || comp.canInstantMatchDomain) {
      setMethod("direct");
    } else if (comp.websiteDomain) {
      setMethod("email_otp");
    } else {
      setMethod("email_otp");
    }
  };

  const handleDirectClaim = async () => {
    if (!selected) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/companies/manage/claim", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
        credentials: "include",
        body: JSON.stringify({
          action: "claim_direct",
          companyId: selected.id,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to claim company.");
      }
      setSuccessMsg(data.message || "Company claimed successfully.");
      await onClaimed();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not claim company.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/companies/manage/claim", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
        credentials: "include",
        body: JSON.stringify({
          action: "send_email_code",
          companyId: selected.id,
          targetEmail: targetEmail.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Could not send verification code.");
      }
      setOtpSentTo(data.maskedTarget || targetEmail.trim());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to send verification code.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/companies/manage/claim", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
        credentials: "include",
        body: JSON.stringify({
          action: "verify_email_code",
          companyId: selected.id,
          code: otpCode.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Verification failed.");
      }
      setSuccessMsg(data.message || "Company verified and claimed!");
      await onClaimed();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleInitWebsiteToken = async (
    mode: "website_meta" | "website_dns",
  ) => {
    if (!selected) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/companies/manage/claim", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
        credentials: "include",
        body: JSON.stringify({
          action: "init_website_verification",
          companyId: selected.id,
          mode,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Could not generate verification token.");
      }
      setWebsiteToken(data as WebsiteTokenData);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to initialize website proof.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyWebsite = async (mode: "website_meta" | "website_dns") => {
    if (!selected) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/companies/manage/claim", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
        credentials: "include",
        body: JSON.stringify({
          action: "verify_website",
          companyId: selected.id,
          mode,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Website verification check failed.");
      }
      setSuccessMsg(data.message || "Website ownership verified!");
      await onClaimed();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Website verification failed.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary mb-1">
              Company Onboarding
            </p>
            <h1 className="text-2xl font-extrabold text-slate-950 tracking-tight">
              Claim Your Company Profile
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Signed in as <strong className="text-slate-900">{user.email}</strong>.
              Find your company below and verify ownership via matching email or
              company website domain.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Company Search & Directory */}
          <div className="lg:col-span-5 space-y-3">
            <label
              htmlFor="claim-company-search"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
            >
              Search Techinika Directory
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="claim-company-search"
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search company name or website..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none"
              />
            </div>

            <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 max-h-[420px] overflow-y-auto bg-white">
              {searching ? (
                <div className="p-6 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  Searching companies...
                </div>
              ) : companies.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  No matching companies found in directory.
                </div>
              ) : (
                companies.map((comp) => {
                  const isSelected = selected?.id === comp.id;
                  const canDirect =
                    comp.canInstantMatchEmail || comp.canInstantMatchDomain;
                  return (
                    <button
                      key={comp.id}
                      type="button"
                      onClick={() => selectCompany(comp)}
                      className={`w-full text-left px-4 py-3.5 transition-colors flex items-start justify-between gap-3 ${
                        isSelected
                          ? "bg-blue-50/60"
                          : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {comp.name}
                        </p>
                        <p className="text-xs text-slate-500 truncate mt-0.5">
                          {comp.websiteDomain || comp.industry || "Directory listing"}
                        </p>
                      </div>
                      <span
                        className={`text-[11px] font-semibold shrink-0 mt-0.5 ${
                          comp.isClaimed
                            ? "text-slate-400"
                            : canDirect
                              ? "text-emerald-700"
                              : "text-primary"
                        }`}
                      >
                        {comp.isClaimed
                          ? "Claimed"
                          : canDirect
                            ? "Instant Match"
                            : "Verify"}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right: Verification Flow */}
          <div className="lg:col-span-7">
            {!selected ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-10 text-center">
                <Building2 className="w-8 h-8 text-slate-400 mx-auto mb-3" />
                <p className="text-sm font-semibold text-slate-800">
                  Select your company from the list
                </p>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  Choose a company to verify ownership using your matching company
                  email address or official website domain.
                </p>
              </div>
            ) : selected.isClaimed ? (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-3">
                <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
                  <Lock className="w-4 h-4 text-slate-500" />
                  {selected.name} is already claimed
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Another verified owner already manages this company. Ask an
                  existing company administrator to add{" "}
                  <strong>{user.email}</strong> under Team Access in their
                  Company Profile.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 p-6 space-y-5">
                <div className="border-b border-slate-100 pb-4">
                  <h2 className="text-lg font-extrabold text-slate-950">
                    Verify Ownership: {selected.name}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    {selected.websiteDomain
                      ? `Official website domain: ${selected.websiteDomain}`
                      : "No website listed — verify via registered company email"}
                    {selected.maskedEmail
                      ? ` · Listed email: ${selected.maskedEmail}`
                      : ""}
                  </p>
                </div>

                {/* Method selector */}
                <div className="flex flex-wrap gap-2">
                  {(selected.canInstantMatchEmail ||
                    selected.canInstantMatchDomain) && (
                    <button
                      type="button"
                      onClick={() => {
                        setMethod("direct");
                        setError(null);
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                        method === "direct"
                          ? "bg-slate-950 text-white border-slate-950"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      Instant Account Match
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMethod("email_otp");
                      setError(null);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                      method === "email_otp"
                        ? "bg-slate-950 text-white border-slate-950"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    Company Email Code
                  </button>
                  {selected.websiteDomain && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setMethod("website_meta");
                          setError(null);
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                          method === "website_meta"
                            ? "bg-slate-950 text-white border-slate-950"
                            : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        Website Meta Tag
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMethod("website_dns");
                          setError(null);
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                          method === "website_dns"
                            ? "bg-slate-950 text-white border-slate-950"
                            : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        Domain DNS TXT
                      </button>
                    </>
                  )}
                </div>

                {error && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700"
                  >
                    {error}
                  </div>
                )}

                {successMsg && (
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    {successMsg}
                  </div>
                )}

                {method === "direct" &&
                  (selected.canInstantMatchEmail ||
                    selected.canInstantMatchDomain) && (
                    <div className="space-y-4">
                      <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
                        <p className="font-bold flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-emerald-700" />
                          Verified Account Match
                        </p>
                        <p>
                          Your authenticated email{" "}
                          <strong>{user.email}</strong> matches{" "}
                          {selected.canInstantMatchEmail
                            ? "this company's registered email address"
                            : `this company's official website domain (${selected.websiteDomain})`}
                          .
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleDirectClaim()}
                        disabled={submitting}
                        className="px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-blue-700 transition-colors inline-flex items-center gap-2 disabled:opacity-50"
                      >
                        {submitting && (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        )}
                        Claim {selected.name} Now
                      </button>
                    </div>
                  )}

                {method === "email_otp" && (
                  <div className="space-y-4">
                    <form onSubmit={handleSendOtp} className="space-y-3">
                      <label className="block text-xs font-semibold text-slate-700">
                        Enter Company Email Address
                        {selected.websiteDomain
                          ? ` (@${selected.websiteDomain} or listed company email)`
                          : ""}
                      </label>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <div className="relative flex-1">
                          <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="email"
                            required
                            value={targetEmail}
                            onChange={(e) => setTargetEmail(e.target.value)}
                            placeholder={
                              selected.websiteDomain
                                ? `founder@${selected.websiteDomain}`
                                : "info@company.com"
                            }
                            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={submitting}
                          className="px-4 py-2.5 rounded-xl bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 transition-colors shrink-0 disabled:opacity-50"
                        >
                          {submitting ? "Sending..." : "Send Code"}
                        </button>
                      </div>
                    </form>

                    {otpSentTo && (
                      <form
                        onSubmit={handleVerifyOtp}
                        className="pt-3 border-t border-slate-100 space-y-3"
                      >
                        <p className="text-xs text-slate-600">
                          Enter the 6-digit code sent to{" "}
                          <strong>{otpSentTo}</strong>:
                        </p>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            required
                            maxLength={6}
                            value={otpCode}
                            onChange={(e) => setOtpCode(e.target.value)}
                            placeholder="123456"
                            className="w-full sm:w-44 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono tracking-widest outline-none focus:border-primary"
                          />
                          <button
                            type="submit"
                            disabled={submitting}
                            className="px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-blue-700 transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-50"
                          >
                            {submitting && (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            )}
                            Verify &amp; Claim
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}

                {(method === "website_meta" || method === "website_dns") && (
                  <div className="space-y-4">
                    <div className="text-xs text-slate-600 leading-relaxed">
                      <Globe className="w-4 h-4 inline mr-1.5 text-primary" />
                      {method === "website_meta"
                        ? `Add a verification meta tag to https://${selected.websiteDomain}/ or publish the token at /.well-known/techinika-verification.txt.`
                        : `Add a DNS TXT record on ${selected.websiteDomain} containing the verification string below.`}
                    </div>

                    {!websiteToken || websiteToken.mode !== method ? (
                      <button
                        type="button"
                        onClick={() => void handleInitWebsiteToken(method)}
                        disabled={submitting}
                        className="px-4 py-2.5 rounded-xl bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 transition-colors inline-flex items-center gap-2 disabled:opacity-50"
                      >
                        {submitting && (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        )}
                        Generate Verification Token
                      </button>
                    ) : (
                      <div className="space-y-3">
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs text-slate-800 break-all">
                          {method === "website_meta"
                            ? websiteToken.metaTag
                            : websiteToken.dnsTxtValue}
                        </div>
                        {method === "website_meta" && (
                          <p className="text-[11px] text-slate-500">
                            Or upload plain text token{" "}
                            <code>{websiteToken.token}</code> to{" "}
                            <code>{websiteToken.wellKnownUrl}</code>.
                          </p>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleVerifyWebsite(method)}
                          disabled={submitting}
                          className="px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-blue-700 transition-colors inline-flex items-center gap-2 disabled:opacity-50"
                        >
                          {submitting && (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          )}
                          Check Website &amp; Claim
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
