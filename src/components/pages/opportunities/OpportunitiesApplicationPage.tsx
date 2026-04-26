"use client";

import React, { useState, useCallback, useMemo, useEffect } from "react";
import { Briefcase, Lightbulb, Plus, ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { PortfolioChip } from "../../ui/chip";
import { FileUploadInput } from "../../ui/upload-input";
import { TextAreaGroup } from "../../ui/textarea-group";
import { InputGroup } from "../../ui/input-group";
import { SectionHeader } from "../../parts/opportunities/SectionHeader";
import Loading from "@/app/loading";
import { getOneOpportunity } from "@/supabase/crud/GET/opportunity";
import { Opportunity } from "@/types/opportunity";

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
    if (link && !formData.portfolios.includes(link)) {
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

  const renderFormContent = useMemo(() => {
    if (isJobType) {
      return (
        <div className="space-y-8">
          <SectionHeader title="Personal Information" />
          <div className="grid sm:grid-cols-2 gap-6">
            <InputGroup label="Full Name" type="text" id="name" required />
            <InputGroup
              label="Email Address"
              type="email"
              id="email"
              required
            />
            <InputGroup label="Phone Number" type="tel" id="phone" />
            <InputGroup
              label="Current Location (City, Country)"
              type="text"
              id="location"
            />
          </div>

          <SectionHeader title="Resume / CV" />
          <div className="bg-white p-6 rounded-xl border border-dashed border-gray-300">
            <FileUploadInput
              label="Click to upload your Resume (.pdf, .docx)"
              id="resume-upload"
              fileName={formData.resume?.name}
              onChange={(file) =>
                setFormData((prev) => ({ ...prev, resume: file }))
              }
              onRemove={() =>
                setFormData((prev) => ({ ...prev, resume: null }))
              }
            />
            {!formData.resume && (
              <p className="text-sm text-gray-500 mt-2">
                Required: PDF or DOCX format, max 5MB.
              </p>
            )}
          </div>

          <SectionHeader title="Portfolio Links (Optional)" />
          <div className="p-6 bg-white rounded-xl border border-gray-200">
            <div className="flex flex-wrap items-center">
              {formData.portfolios.map((link) => (
                <PortfolioChip
                  key={link}
                  link={link}
                  onRemove={handleRemovePortfolio}
                />
              ))}
            </div>
            <div className="flex mt-4">
              <input
                type="url"
                placeholder="Add Link (e.g., github.com/user)"
                value={formData.newPortfolioLink}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    newPortfolioLink: e.target.value,
                  }))
                }
                onKeyDown={(e) => e.key === "Enter" && handleAddPortfolio()}
                className="flex-grow p-3 border border-gray-300 rounded-l-lg focus:ring-primary focus:border-primary"
              />
              <button
                type="button"
                onClick={handleAddPortfolio}
                className="bg-primary text-white p-3 rounded-r-lg hover:bg-primary transition"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-gray-500 mt-2">Max 5 links allowed.</p>
          </div>

          <SectionHeader title="Cover Letter" />
          <TextAreaGroup
            label="Your Cover Letter (max 500 words)"
            id="cover-letter"
            required
          />

          <SectionHeader title="Optional Supporting Documents" />
          <div className="grid sm:grid-cols-1 gap-4 p-6 bg-white rounded-xl border border-gray-200">
            {formData.supportingDocs.map((file, index) => (
              <FileUploadInput
                key={index}
                label={`Upload Document ${
                  index + 1
                } (Certificates, Recommendations, etc.)`}
                id={`doc-upload-${index}`}
                fileName={file?.name}
                onChange={(f) => handleSupportingDocChange(f, index)}
                onRemove={() => handleRemoveSupportingDoc(index)}
              />
            ))}
            <p className="text-sm text-gray-500 mt-2">
              Max 3 optional files. PDF preferred.
            </p>
          </div>
        </div>
      );
    } else if (!isJobType) {
      return (
        <div className="space-y-8">
          <SectionHeader title="Firm & Contact Details" />
          <div className="grid sm:grid-cols-2 gap-6">
            <InputGroup
              label="Company Name"
              type="text"
              id="company-name"
              required
            />
            <InputGroup
              label="Primary Contact Email"
              type="email"
              id="tender-email"
              required
            />
          </div>

          <SectionHeader title="Technical Proposal (Document Upload)" />
          <p className="text-gray-600 bg-yellow-50 p-3 rounded-lg border border-yellow-200">
            *Note: For tenders, the form usually requires structured responses,
            complex file uploads, and specific budget breakdowns not included
            here. This is a simplified placeholder.*
          </p>
          <FileUploadInput
            label="Upload Technical Proposal Document"
            id="tender-proposal"
            fileName={undefined}
            onChange={() => {}}
          />
        </div>
      );
    }
  }, [
    formData,
    handleAddPortfolio,
    handleRemovePortfolio,
    handleSupportingDocChange,
    handleRemoveSupportingDoc,
    isJobType,
  ]);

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
              {renderFormContent}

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
            <div className="sticky top-10 bg-white p-6 rounded-xl shadow-lg border border-yellow-100 space-y-6">
              <div className="flex items-center text-xl font-bold border-b pb-3 text-yellow-600">
                <Lightbulb className="w-6 h-6 mr-3" />
                Insider Tips & Hints
              </div>

              {opportunity?.hints?.bestCandidate ? (
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold text-gray-800">
                    Ideal {opportunity?.type} Profile:
                  </h3>
                  <p className="text-gray-600 bg-yellow-50 p-3 rounded-lg border-l-4 border-yellow-400 text-sm italic">
                    {opportunity?.hints.bestCandidate}
                  </p>
                </div>
              ) : (
                <p>No hints shared!</p>
              )}

              <div className="space-y-3 pt-4 border-t border-yellow-100">
                <h3 className="text-lg font-semibold text-gray-800">
                  Winning Tips:
                </h3>
                {opportunity?.hints?.winningTips ? (
                  <ul className="space-y-2 text-gray-600">
                    {opportunity?.hints.winningTips.map((tip, index) => (
                      <li key={index} className="flex items-start text-sm">
                        <span className="text-yellow-500 font-bold text-lg mr-2">
                          •
                        </span>
                        {tip}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No tips shared!</p>
                )}
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
