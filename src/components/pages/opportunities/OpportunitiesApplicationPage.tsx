"use client";

import React, { useState, useCallback, useEffect } from "react";
import { Briefcase, ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Loading from "@/app/loading";
import NotFoundPage from "@/app/not-found";
import { getOneOpportunity } from "@/supabase/crud/GET/opportunity";
import { Opportunity } from "@/types/opportunity";
import { ApplicationForm } from "../../parts/opportunities/ApplicationForm";
import { ApplicationTips } from "../../parts/opportunities/ApplicationTips";
import { isExpired, normalizeHttpUrl, parseSafeDate } from "@/lib/utils";

interface ApplyPageProps {
  opportunitySlug: string;
  initialOpportunity?: Opportunity | null;
}

export default function OpportunityApplicationPage({
  opportunitySlug,
  initialOpportunity,
}: ApplyPageProps) {
  const router = useRouter();
  const [isJobType, setIsJobType] = useState(
    initialOpportunity
      ? initialOpportunity.type === "Job" ||
          initialOpportunity.type === "Internship"
      : true,
  );
  const [opportunity, setOpportunity] = useState<Opportunity | null>(
    initialOpportunity ?? null,
  );
  const [loading, setLoading] = useState(initialOpportunity === undefined);

  const [fields, setFields] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    coverLetter: "",
    companyName: "",
    tenderEmail: "",
  });

  const [formData, setFormData] = useState({
    resume: null as File | null,
    proposal: null as File | null,
    portfolios: [] as string[],
    newPortfolioLink: "",
    supportingDocs: [null, null, null] as (File | null)[],
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formStatus, setFormStatus] = useState<"idle" | "success" | "error">(
    "idle",
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (initialOpportunity) {
      if (
        initialOpportunity.application_link &&
        initialOpportunity.application_link !== "apply"
      ) {
        router.replace(`/opportunities/${opportunitySlug}`);
      }
      return;
    }

    const getData = async () => {
      setLoading(true);
      try {
        const data = await getOneOpportunity(opportunitySlug);
        if (!data) {
          setOpportunity(null);
          return;
        }
        if (data.application_link && data.application_link !== "apply") {
          router.replace(`/opportunities/${opportunitySlug}`);
          return;
        }
        setIsJobType(data.type === "Job" || data.type === "Internship");
        setOpportunity(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    getData();
  }, [opportunitySlug, router, initialOpportunity]);

  const handleFieldChange = useCallback(
    (key: keyof typeof fields, value: string) => {
      setFields((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const handleAddPortfolio = useCallback(() => {
    const normalized = normalizeHttpUrl(formData.newPortfolioLink);
    if (!normalized) {
      setErrorMessage("Please enter a valid portfolio URL (e.g., https://github.com/username).");
      return;
    }
    setErrorMessage(null);
    if (
      !formData.portfolios.includes(normalized) &&
      formData.portfolios.length < 5
    ) {
      setFormData((prev) => ({
        ...prev,
        portfolios: [...prev.portfolios, normalized],
        newPortfolioLink: "",
      }));
    }
  }, [formData.newPortfolioLink, formData.portfolios]);

  const handleRemovePortfolio = useCallback((linkToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      portfolios: prev.portfolios.filter((link) => link !== linkToRemove),
    }));
  }, []);

  const handleSupportingDocChange = useCallback((file: File, index: number) => {
    setFormData((prev) => {
      const newDocs = [...prev.supportingDocs];
      newDocs[index] = file;
      return { ...prev, supportingDocs: newDocs };
    });
  }, []);

  const handleRemoveSupportingDoc = useCallback((index: number) => {
    setFormData((prev) => {
      const newDocs = [...prev.supportingDocs];
      newDocs[index] = null;
      return { ...prev, supportingDocs: newDocs };
    });
  }, []);

  const handleProposalChange = useCallback((file: File | null) => {
    setFormData((prev) => ({ ...prev, proposal: file }));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!opportunity) return;

    setIsSubmitting(true);
    setFormStatus("idle");
    setErrorMessage(null);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append("opportunity_id", opportunity.id);
      formDataToSend.append("opportunity_title", opportunity.title);

      if (isJobType) {
        formDataToSend.append("name", fields.name);
        formDataToSend.append("email", fields.email);
        formDataToSend.append("phone", fields.phone);
        formDataToSend.append("location", fields.location);
        formDataToSend.append("cover_letter", fields.coverLetter);
        const orgLabel =
          opportunity.company?.name || opportunity.organization || "";
        if (orgLabel) {
          formDataToSend.append("company_name", orgLabel);
        }
      } else {
        formDataToSend.append("company_name", fields.companyName);
        formDataToSend.append("tender_email", fields.tenderEmail);
        formDataToSend.append("email", fields.tenderEmail);
      }

      formDataToSend.append("portfolios", JSON.stringify(formData.portfolios));

      if (formData.resume) {
        formDataToSend.append("resume", formData.resume);
      }
      if (formData.proposal) {
        formDataToSend.append("proposal", formData.proposal);
      }
      formData.supportingDocs.forEach((doc) => {
        if (doc) {
          formDataToSend.append("supportingDocs", doc);
        }
      });

      const response = await fetch("/api/opportunities/apply", {
        method: "POST",
        body: formDataToSend,
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.error || "Failed to submit application");
      }

      setFormStatus("success");
      setFields({
        name: "",
        email: "",
        phone: "",
        location: "",
        coverLetter: "",
        companyName: "",
        tenderEmail: "",
      });
      setFormData({
        resume: null,
        proposal: null,
        portfolios: [],
        newPortfolioLink: "",
        supportingDocs: [null, null, null],
      });
    } catch (err: any) {
      console.error(err);
      setFormStatus("error");
      setErrorMessage(
        err?.message ||
          "An error occurred during submission. Please check your inputs and try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <Loading />;
  if (!opportunity) return <NotFoundPage />;

  const parsedExpiry = parseSafeDate(opportunity.expires_at);
  const expired = parsedExpiry ? isExpired(parsedExpiry) : false;

  return (
    <div className="min-h-screen bg-slate-50/60 pb-16">
      <header className="bg-slate-950 py-12 sm:py-16 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href={`/opportunities/${opportunitySlug}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 hover:text-white transition-colors mb-5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Opportunity Details
          </Link>

          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
              <Briefcase className="w-6 h-6 text-blue-300" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-300">
                {opportunity.type} Application
              </p>
              <h1 className="text-2xl sm:text-4xl font-extrabold mt-1 leading-tight tracking-tight">
                {opportunity.title}
              </h1>
              {opportunity.seo_description && (
                <p className="mt-2.5 text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
                  {opportunity.seo_description}
                </p>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs">
            <h2 className="text-2xl font-extrabold text-slate-950 tracking-tight mb-6">
              Submit Your Application
            </h2>

            {expired ? (
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center">
                <p className="font-bold text-slate-900 mb-1">
                  Applications Closed
                </p>
                <p className="text-sm text-slate-600 mb-5">
                  The deadline for this opportunity has passed.
                </p>
                <Link
                  href="/opportunities"
                  className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
                >
                  Browse Open Opportunities
                </Link>
              </div>
            ) : (
              <>
                {formStatus === "success" && (
                  <div
                    className="p-4 mb-6 text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2.5"
                    role="alert"
                  >
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>
                      Application submitted successfully! Thank you for applying.
                    </span>
                  </div>
                )}

                {(formStatus === "error" || errorMessage) && (
                  <div
                    className="p-4 mb-6 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl"
                    role="alert"
                  >
                    {errorMessage ||
                      "An error occurred during submission. Please check your inputs and try again."}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-8">
                  <ApplicationForm
                    fields={fields}
                    onFieldChange={handleFieldChange}
                    formData={formData}
                    isJobType={isJobType}
                    onResumeChange={(file) =>
                      setFormData((prev) => ({ ...prev, resume: file }))
                    }
                    onProposalChange={handleProposalChange}
                    onAddPortfolio={handleAddPortfolio}
                    onRemovePortfolio={handleRemovePortfolio}
                    onNewPortfolioLinkChange={(value) =>
                      setFormData((prev) => ({ ...prev, newPortfolioLink: value }))
                    }
                    onSupportingDocChange={handleSupportingDocChange}
                    onRemoveSupportingDoc={handleRemoveSupportingDoc}
                  />

                  <div className="pt-6 border-t border-slate-100">
                    <button
                      type="submit"
                      disabled={isSubmitting || (isJobType && !formData.resume)}
                      className="w-full py-3.5 px-6 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-blue-700 disabled:bg-slate-300 disabled:text-slate-600 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        `Submit ${opportunity.type} Application`
                      )}
                    </button>
                    <p className="text-xs text-center text-slate-500 mt-3">
                      By submitting this application, you confirm that all details provided are accurate.
                    </p>
                  </div>
                </form>
              </>
            )}
          </div>

          <aside className="lg:col-span-4 lg:sticky lg:top-8">
            <ApplicationTips opportunity={opportunity} />
          </aside>
        </div>
      </main>
    </div>
  );
}
