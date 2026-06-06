"use client";

import React, { useState, useCallback, useEffect } from "react";
import { Briefcase, ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";
import Loading from "@/app/loading";
import { getOneOpportunity } from "@/supabase/crud/GET/opportunity";
import { Opportunity } from "@/types/opportunity";
import { ApplicationForm } from "../../parts/opportunities/ApplicationForm";
import { ApplicationTips } from "../../parts/opportunities/ApplicationTips";

interface ApplyPageProps {
  opportunitySlug: string;
}

export default function OpportunityApplicationPage({
  opportunitySlug,
}: ApplyPageProps) {
  const [isJobType, setIsJobType] = useState(true);
  const [opportunity, setOpportunity] = useState<Opportunity | null>(null);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    cover_letter: "",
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

  useEffect(() => {
    const getData = async () => {
      setLoading(true);
      try {
        const data = await getOneOpportunity(opportunitySlug);
        if (data?.application_link && data?.application_link !== "apply") {
          window.location.href = `/opportunities/${opportunitySlug}`;
          return;
        }
        setIsJobType(
          data?.type === "Job" || data?.type === "Internship" ? true : false,
        );
        setOpportunity(data);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    getData();
  }, [opportunitySlug]);

  const handleAddPortfolio = useCallback(() => {
    const link = formData.newPortfolioLink.trim();
    if (link && !formData.portfolios.includes(link) && formData.portfolios.length < 5) {
      setFormData((prev) => ({
        ...prev,
        portfolios: [...prev.portfolios, link],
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
    setIsSubmitting(true);
    setFormStatus("idle");

    try {
      const companyName = opportunity?.company?.name || opportunity?.organization || "";
      
      const formDataToSend = new FormData();
      formDataToSend.append("opportunity_id", opportunity!.id);
      formDataToSend.append("opportunity_title", opportunity!.title);
      formDataToSend.append("company_name", companyName);
      formDataToSend.append("name", (document.getElementById("name") as HTMLInputElement)?.value || "");
      formDataToSend.append("email", (document.getElementById("email") as HTMLInputElement)?.value || "");
      formDataToSend.append("phone", (document.getElementById("phone") as HTMLInputElement)?.value || "");
      formDataToSend.append("location", (document.getElementById("location") as HTMLInputElement)?.value || "");
      formDataToSend.append("cover_letter", (document.getElementById("cover-letter") as HTMLTextAreaElement)?.value || "");
      formDataToSend.append("company_name", (document.getElementById("company-name") as HTMLInputElement)?.value || "");
      formDataToSend.append("tender_email", (document.getElementById("tender-email") as HTMLInputElement)?.value || "");
      formDataToSend.append("portfolios", JSON.stringify(formData.portfolios));

      if (formData.resume) {
        formDataToSend.append("resume", formData.resume);
      }
      if (formData.proposal) {
        formDataToSend.append("proposal", formData.proposal);
      }
      if (formData.supportingDocs[0]) {
        formDataToSend.append("supportingDocs", formData.supportingDocs[0]);
      }
      if (formData.supportingDocs[1]) {
        formDataToSend.append("supportingDocs", formData.supportingDocs[1]);
      }
      if (formData.supportingDocs[2]) {
        formDataToSend.append("supportingDocs", formData.supportingDocs[2]);
      }

      const response = await fetch("/api/opportunities/apply", {
        method: "POST",
        body: formDataToSend,
      });

      if (!response.ok) {
        throw new Error("Failed to submit");
      }

      setFormStatus("success");

      [
        "name",
        "email",
        "phone",
        "location",
        "cover-letter",
        "company-name",
        "tender-email",
      ].forEach((id) => {
        const el = document.getElementById(id) as HTMLInputElement | null;
        if (el) el.value = "";
      });

      setFormData({
        name: "",
        email: "",
        phone: "",
        location: "",
        cover_letter: "",
        resume: null,
        proposal: null,
        portfolios: [],
        newPortfolioLink: "",
        supportingDocs: [null, null, null],
      });
    } catch (err) {
      console.error(err);
      setFormStatus("error");
    }

    setIsSubmitting(false);
  };

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-primary pt-16 pb-20 text-white rounded-b-3xl shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-start">
            <Briefcase className="w-12 h-12 mr-5 text-blue-200" />
            <div>
              <p className="text-sm font-semibold uppercase opacity-80">
                {opportunity?.type} Application
              </p>
              <h1 className="text-4xl font-extrabold mt-1 leading-tight">
                {opportunity?.title}
              </h1>
              <p className="mt-3 text-lg opacity-90 max-w-4xl">
                {opportunity?.seo_description}
              </p>
            </div>
          </div>
          <div className="mt-8">
            <Link
              href={`/opportunities/${opportunitySlug}`}
              className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-full shadow-sm text-primary bg-white hover:bg-gray-100 transition duration-150"
            >
              Read Full Details
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 pb-10">
        <div className="grid lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-xl shadow-xl border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-800 border-b pb-4 mb-8">
              Submit Your Application
            </h2>

            {formStatus === "success" && (
              <div
                className="p-4 mb-4 text-sm text-green-700 bg-green-100 rounded-lg"
                role="alert"
              >
                Application submitted successfully! Thank you for applying.
              </div>
            )}
            {formStatus === "error" && (
              <div
                className="p-4 mb-4 text-sm text-red-700 bg-red-100 rounded-lg"
                role="alert"
              >
                An error occurred during submission. Please check your inputs
                and try again.
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
              <ApplicationForm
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

              <div className="pt-6 border-t border-gray-100">
                <button
                  type="submit"
                  disabled={isSubmitting || (isJobType && !formData.resume)}
                  className={`w-full py-3 px-4 rounded-full text-white font-semibold transition duration-300 flex items-center justify-center 
                                        ${
                                          isSubmitting
                                            ? "bg-primary cursor-not-allowed"
                                            : "bg-primary hover:bg-primary shadow-md"
                                        }
                                        ${
                                          opportunity?.type === "Job" &&
                                          !formData.resume
                                            ? "bg-gray-400 cursor-not-allowed"
                                            : ""
                                        }
                                    `}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    `Apply for ${opportunity?.title.split(" ")[0]} Opportunity`
                  )}
                </button>
                <p className="text-xs text-center text-gray-500 mt-2">
                  {`By clicking 'Apply', you agree to our terms and conditions.`}
                </p>
              </div>
            </form>
          </div>

          <aside className="lg:col-span-1">
            <ApplicationTips opportunity={opportunity} />
          </aside>
        </div>
      </main>
    </div>
  );
}
