"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import {
  CheckCircle2,
  Loader2,
  Lock,
  Plus,
  Save,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import type {
  CompanyMemberRole,
  CompanyProfile,
  TeamMemberEntry,
} from "./types";

const AVAILABLE_ROLES = [
  "Hiring",
  "Event Organizer",
  "Startup Company",
  "Partner",
  "Other",
];

interface CompanyProfileSectionProps {
  company: CompanyProfile;
  onUpdated: (company: CompanyProfile) => void;
}

export default function CompanyProfileSection({
  company,
  onUpdated,
}: CompanyProfileSectionProps) {
  const isOwner = company.currentUserRole === "owner";

  const [name, setName] = useState(company.name || "");
  const [description, setDescription] = useState(company.description || "");
  const [industry, setIndustry] = useState(company.industry || "");
  const [country, setCountry] = useState(company.country || "");
  const [location, setLocation] = useState(company.location || "");
  const [website, setWebsite] = useState(company.website || "");
  const [email, setEmail] = useState(company.email || "");
  const [logoUrl, setLogoUrl] = useState(
    company.image?.url || company.logo_url || "",
  );
  const [imageRef, setImageRef] = useState<string | null>(company.image_ref);
  const [roles, setRoles] = useState<string[]>(company.roles || []);
  const [tags, setTags] = useState(company.tags || "");
  const [learnMoreText, setLearnMoreText] = useState(
    (company.learn_more_links || []).join("\n"),
  );
  const [isActive, setIsActive] = useState(company.is_active !== false);
  const [momoCode, setMomoCode] = useState(company.momo_pay_code || "");
  const [momoName, setMomoName] = useState(company.momo_pay_name || "");
  const [orgEmails, setOrgEmails] = useState<string[]>(
    company.organizer_emails || [],
  );
  const [teamRoles, setTeamRoles] = useState<Record<string, CompanyMemberRole>>(
    () => {
      const map: Record<string, CompanyMemberRole> = {};
      for (const m of company.teamMembers || []) {
        map[m.email.toLowerCase()] = m.role;
      }
      return map;
    },
  );
  const [newOrgEmail, setNewOrgEmail] = useState("");
  const [newOrgRole, setNewOrgRole] = useState<CompanyMemberRole>("editor");

  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const primaryOwnerEmails = useMemo(() => {
    const set = new Set<string>();
    for (const m of company.teamMembers || []) {
      if (m.isPrimaryOwner) set.add(m.email.toLowerCase());
    }
    return set;
  }, [company.teamMembers]);

  const toggleRole = (role: string) => {
    setRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role],
    );
  };

  const addTeamEmail = () => {
    if (!isOwner) return;
    const clean = newOrgEmail.trim().toLowerCase();
    if (!clean) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setFeedback({ type: "error", text: "Enter a valid team email address." });
      return;
    }
    if (!orgEmails.includes(clean)) {
      setOrgEmails((prev) => [...prev, clean]);
    }
    setTeamRoles((prev) => ({ ...prev, [clean]: newOrgRole }));
    setNewOrgEmail("");
    setFeedback(null);
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    setFeedback(null);
    try {
      const form = new FormData();
      form.append("companyId", company.id);
      form.append("scope", "company_logo");
      form.append("file", file);

      const res = await fetch("/api/companies/manage/upload-logo", {
        method: "POST",
        headers: { "X-Requested-With": "XMLHttpRequest" },
        credentials: "include",
        body: form,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to upload logo.");
      }
      if (data.url) setLogoUrl(data.url);
      if (data.assetId) setImageRef(data.assetId);
      setFeedback({
        type: "success",
        text: "Company logo uploaded and linked.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Logo upload failed.",
      });
    } finally {
      setUploadingLogo(false);
      e.target.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const pendingEmails = [...orgEmails];
    const nextTeamRoles = { ...teamRoles };
    const trailing = newOrgEmail.trim().toLowerCase();
    if (isOwner && trailing && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trailing)) {
      if (!pendingEmails.includes(trailing)) pendingEmails.push(trailing);
      nextTeamRoles[trailing] = newOrgRole;
      setOrgEmails(pendingEmails);
      setTeamRoles(nextTeamRoles);
      setNewOrgEmail("");
    }

    const learnMoreLinks = learnMoreText
      .split(/\n+/)
      .map((l) => l.trim())
      .filter(Boolean);

    try {
      const payload: Record<string, unknown> = {
        companyId: company.id,
        name: name.trim(),
        description: description.trim(),
        industry: industry.trim(),
        country: country.trim(),
        location: location.trim(),
        logo_url: logoUrl.trim(),
        image_ref: imageRef,
        roles,
        tags,
        learn_more_links: learnMoreLinks,
      };

      if (isOwner) {
        payload.website = website.trim();
        payload.email = email.trim();
        payload.is_active = isActive;
        payload.momo_pay_code = momoCode.trim();
        payload.momo_pay_name = momoName.trim();
        payload.organizer_emails = pendingEmails;
        payload.team_roles = nextTeamRoles;
      }

      const res = await fetch("/api/companies/manage/company", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to save company profile.");
      }
      if (data.company) {
        const updated = data.company as CompanyProfile;
        onUpdated(updated);
        const refreshedRoles: Record<string, CompanyMemberRole> = {};
        for (const m of updated.teamMembers || []) {
          refreshedRoles[m.email.toLowerCase()] = m.role;
        }
        setTeamRoles(refreshedRoles);
        setOrgEmails(updated.organizer_emails || []);
      }

      const inviteNote =
        typeof data.invitesSent === "number" && data.invitesSent > 0
          ? ` Email invite sent to ${data.invitesSent} new teammate(s).`
          : "";
      const warningNote =
        typeof data.warning === "string" && data.warning
          ? ` Note: ${data.warning}`
          : "";

      setFeedback({
        type: "success",
        text: isOwner
          ? `Company profile, status, MoMo Pay, and team access saved.${inviteNote}${warningNote}`
          : "Company profile details saved.",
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

  const displayedMembers: TeamMemberEntry[] = useMemo(() => {
    const byEmail = new Map<string, TeamMemberEntry>();
    for (const m of company.teamMembers || []) {
      const em = m.email.toLowerCase();
      byEmail.set(em, {
        ...m,
        role: m.isPrimaryOwner ? "owner" : teamRoles[em] || m.role,
      });
    }
    for (const em of orgEmails) {
      const clean = em.toLowerCase();
      if (!byEmail.has(clean)) {
        byEmail.set(clean, {
          email: clean,
          role: teamRoles[clean] || "editor",
          userId: null,
          isPrimaryOwner: false,
        });
      }
    }
    return Array.from(byEmail.values());
  }, [company.teamMembers, orgEmails, teamRoles]);

  return (
    <form onSubmit={handleSave} className="space-y-6">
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

      {!isOwner && (
        <div className="p-4 rounded-xl border border-amber-200 bg-amber-50 text-xs text-amber-900 flex items-start gap-2.5">
          <Lock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Editor Access</p>
            <p className="mt-0.5">
              You can edit company descriptions, events, and opportunities. Only
              a verified company owner can change operating status, official
              email/website, MoMo Pay payouts, or Team Access.
            </p>
          </div>
        </div>
      )}

      {/* Verification banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden shrink-0">
            <Image
              src={logoUrl || "/techinika.png"}
              alt={company.name}
              width={48}
              height={48}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-950">
                {company.name}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                <ShieldCheck className="w-3.5 h-3.5" />
                {isOwner ? "Verified Owner" : "Authorized Editor"}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Slug: <code>/{company.slug}</code>
              {company.verified_domain
                ? ` · Domain: ${company.verified_domain}`
                : ""}
            </p>
          </div>
        </div>

        <label className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer text-xs font-semibold text-slate-700 hover:bg-slate-100">
          {uploadingLogo ? (
            <Loader2 className="w-4 h-4 animate-spin text-primary" />
          ) : (
            <Upload className="w-4 h-4 text-primary" />
          )}
          <span>{uploadingLogo ? "Uploading..." : "Upload Logo"}</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={(e) => void handleLogoUpload(e)}
            disabled={uploadingLogo}
            className="hidden"
          />
        </label>
      </div>

      {/* Core Information (featured_startups) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-base font-extrabold text-slate-950">
            Company Details
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Public directory information stored in{" "}
            <code>featured_startups</code>.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Company Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Operating Status {!isOwner && "(Owner only)"}
            </label>
            <select
              disabled={!isOwner}
              value={isActive ? "active" : "discontinued"}
              onChange={(e) => setIsActive(e.target.value === "active")}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white outline-none focus:border-primary disabled:bg-slate-50 disabled:text-slate-500"
            >
              <option value="active">Active (Currently Operating)</option>
              <option value="discontinued">
                Discontinued (Archived Notice Shown)
              </option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Industry
            </label>
            <input
              type="text"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder="e.g. FinTech, AI, AgriTech"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Country
            </label>
            <input
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="e.g. Rwanda"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Office / City Location
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Kigali, KG 7 Ave"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Website URL {!isOwner && "(Owner only)"}
            </label>
            <input
              type="url"
              disabled={!isOwner}
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://yourcompany.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary disabled:bg-slate-50 disabled:text-slate-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Official Contact Email {!isOwner && "(Owner only)"}
            </label>
            <input
              type="email"
              disabled={!isOwner}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="hello@yourcompany.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary disabled:bg-slate-50 disabled:text-slate-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Logo URL
            </label>
            <input
              type="url"
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Company Overview / Description
          </label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what your company builds and offers..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
          />
        </div>

        <div>
          <span className="block text-xs font-semibold text-slate-700 mb-2">
            Ecosystem Roles
          </span>
          <div className="flex flex-wrap gap-2">
            {AVAILABLE_ROLES.map((role) => {
              const checked = roles.includes(role);
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => toggleRole(role)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    checked
                      ? "bg-primary text-white border-primary"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {role}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Tags (comma-separated)
            </label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="fintech, mobile-money, rwanda"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Social / Learn More Links (one URL per line)
            </label>
            <textarea
              rows={2}
              value={learnMoreText}
              onChange={(e) => setLearnMoreText(e.target.value)}
              placeholder="https://linkedin.com/company/..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
            />
          </div>
        </div>
      </div>

      {/* MoMo Pay & Team Access */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
        <div className="border-b border-slate-100 pb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-slate-950">
              Event Payouts (MoMo Pay) &amp; Team Access
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              MoMo Pay instructions shown at ticket checkout and teammates
              authorized to manage this company.
            </p>
          </div>
          {!isOwner && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
              <Lock className="w-3.5 h-3.5" />
              Owner Only
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              MoMo Pay Code
            </label>
            <input
              type="text"
              disabled={!isOwner}
              value={momoCode}
              onChange={(e) => setMomoCode(e.target.value)}
              placeholder="e.g. 123456"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono outline-none focus:border-primary disabled:bg-slate-50 disabled:text-slate-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              MoMo Account Name
            </label>
            <input
              type="text"
              disabled={!isOwner}
              value={momoName}
              onChange={(e) => setMomoName(e.target.value)}
              placeholder="e.g. Acme Rwanda Ltd"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary disabled:bg-slate-50 disabled:text-slate-500"
            />
          </div>
        </div>

        <div className="space-y-3">
          <label className="block text-xs font-semibold text-slate-700">
            Authorized Team Access (New additions receive an email invite)
          </label>
          {isOwner && (
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                value={newOrgEmail}
                onChange={(e) => setNewOrgEmail(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTeamEmail();
                  }
                }}
                placeholder="teammate@company.com"
                className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-primary"
              />
              <select
                value={newOrgRole}
                onChange={(e) =>
                  setNewOrgRole(e.target.value as CompanyMemberRole)
                }
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white outline-none focus:border-primary"
              >
                <option value="editor">Editor</option>
                <option value="owner">Owner</option>
              </select>
              <button
                type="button"
                onClick={addTeamEmail}
                className="px-4 py-2 rounded-xl bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 inline-flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Teammate
              </button>
            </div>
          )}

          {displayedMembers.length > 0 && (
            <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
              {displayedMembers.map((member) => {
                const isPrimary =
                  member.isPrimaryOwner ||
                  primaryOwnerEmails.has(member.email.toLowerCase());
                return (
                  <div
                    key={member.email}
                    className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-semibold text-slate-900 truncate">
                        {member.email}
                      </span>
                      {isPrimary && (
                        <span className="text-[11px] font-semibold text-emerald-700">
                          · Primary Owner
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {isOwner && !isPrimary ? (
                        <>
                          <select
                            value={
                              teamRoles[member.email.toLowerCase()] ||
                              member.role
                            }
                            onChange={(e) =>
                              setTeamRoles((prev) => ({
                                ...prev,
                                [member.email.toLowerCase()]: e.target
                                  .value as CompanyMemberRole,
                              }))
                            }
                            className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 outline-none"
                          >
                            <option value="editor">Editor</option>
                            <option value="owner">Owner</option>
                          </select>
                          <button
                            type="button"
                            aria-label={`Remove ${member.email}`}
                            onClick={() =>
                              setOrgEmails((prev) =>
                                prev.filter(
                                  (item) =>
                                    item.toLowerCase() !==
                                    member.email.toLowerCase(),
                                ),
                              )
                            }
                            className="p-1 text-slate-400 hover:text-red-600"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : (
                        <span className="text-[11px] font-semibold capitalize text-slate-500">
                          {isPrimary ? "Owner" : member.role}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-3 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-blue-700 transition-colors inline-flex items-center gap-2 disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          Save Company Profile
        </button>
      </div>
    </form>
  );
}

