"use client";

import React from "react";
import { Plus } from "lucide-react";
import { PortfolioChip } from "../../ui/chip";
import { FileUploadInput } from "../../ui/upload-input";
import { TextAreaGroup } from "../../ui/textarea-group";
import { InputGroup } from "../../ui/input-group";
import { SectionHeader } from "./SectionHeader";

interface ApplicationFields {
  name: string;
  email: string;
  phone: string;
  location: string;
  coverLetter: string;
  companyName: string;
  tenderEmail: string;
}

interface ApplicationFormProps {
  fields: ApplicationFields;
  onFieldChange: (key: keyof ApplicationFields, value: string) => void;
  formData: {
    resume: File | null;
    proposal: File | null;
    portfolios: string[];
    newPortfolioLink: string;
    supportingDocs: (File | null)[];
  };
  isJobType: boolean;
  onResumeChange: (file: File | null) => void;
  onProposalChange: (file: File | null) => void;
  onAddPortfolio: () => void;
  onRemovePortfolio: (link: string) => void;
  onNewPortfolioLinkChange: (value: string) => void;
  onSupportingDocChange: (file: File, index: number) => void;
  onRemoveSupportingDoc: (index: number) => void;
}

export const ApplicationForm: React.FC<ApplicationFormProps> = ({
  fields,
  onFieldChange,
  formData,
  isJobType,
  onResumeChange,
  onProposalChange,
  onAddPortfolio,
  onRemovePortfolio,
  onNewPortfolioLinkChange,
  onSupportingDocChange,
  onRemoveSupportingDoc,
}) => {
  if (isJobType) {
    return (
      <div className="space-y-8">
        <div>
          <SectionHeader title="Personal Information" />
          <div className="grid sm:grid-cols-2 gap-5 mt-4">
            <InputGroup
              label="Full Name"
              type="text"
              id="name"
              value={fields.name}
              onChange={(e) => onFieldChange("name", e.target.value)}
              maxLength={150}
              required
            />
            <InputGroup
              label="Email Address"
              type="email"
              id="email"
              value={fields.email}
              onChange={(e) => onFieldChange("email", e.target.value)}
              maxLength={254}
              required
            />
            <InputGroup
              label="Phone Number"
              type="tel"
              id="phone"
              value={fields.phone}
              onChange={(e) => onFieldChange("phone", e.target.value)}
              maxLength={40}
            />
            <InputGroup
              label="Current Location (City, Country)"
              type="text"
              id="location"
              value={fields.location}
              onChange={(e) => onFieldChange("location", e.target.value)}
              maxLength={150}
            />
          </div>
        </div>

        <div>
          <SectionHeader title="Resume / CV" />
          <div className="bg-slate-50/70 p-5 rounded-2xl border border-dashed border-slate-300 mt-3">
            <FileUploadInput
              label="Upload Resume (.pdf, .doc, .docx)"
              id="resume-upload"
              fileName={formData.resume?.name}
              onChange={(file) => onResumeChange(file)}
              onRemove={() => onResumeChange(null)}
            />
            {!formData.resume && (
              <p className="text-xs text-slate-500 mt-2.5">
                Required: PDF, DOC, or DOCX format, max 5MB.
              </p>
            )}
          </div>
        </div>

        <div>
          <SectionHeader title="Portfolio Links (Optional)" />
          <div className="p-5 bg-slate-50/70 rounded-2xl border border-slate-200/80 mt-3">
            {formData.portfolios.length > 0 && (
              <div className="flex flex-wrap items-center mb-3">
                {formData.portfolios.map((link) => (
                  <PortfolioChip
                    key={link}
                    link={link}
                    onRemove={onRemovePortfolio}
                  />
                ))}
              </div>
            )}
            <div className="flex">
              <input
                type="url"
                placeholder="https://github.com/username"
                value={formData.newPortfolioLink}
                onChange={(e) => onNewPortfolioLinkChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    onAddPortfolio();
                  }
                }}
                className="grow px-3.5 py-2.5 border border-slate-200 rounded-l-xl bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
              <button
                type="button"
                aria-label="Add portfolio link"
                onClick={onAddPortfolio}
                className="bg-primary text-white px-4 rounded-r-xl hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500 mt-2">Max 5 links allowed.</p>
          </div>
        </div>

        <div>
          <SectionHeader title="Cover Letter" />
          <div className="mt-3">
            <TextAreaGroup
              label="Your Cover Letter (max 500 words)"
              id="cover-letter"
              value={fields.coverLetter}
              onChange={(e) => onFieldChange("coverLetter", e.target.value)}
              maxLength={10000}
              required
            />
          </div>
        </div>

        <div>
          <SectionHeader title="Optional Supporting Documents" />
          <div className="space-y-3 p-5 bg-slate-50/70 rounded-2xl border border-slate-200/80 mt-3">
            {formData.supportingDocs.map((file, index) => (
              <FileUploadInput
                key={index}
                label={`Upload Document ${index + 1} (Certificates, Recommendations)`}
                id={`doc-upload-${index}`}
                fileName={file?.name}
                onChange={(f) => onSupportingDocChange(f, index)}
                onRemove={() => onRemoveSupportingDoc(index)}
              />
            ))}
            <p className="text-xs text-slate-500 pt-1">
              Max 3 optional files, up to 5MB each.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <SectionHeader title="Firm & Contact Details" />
        <div className="grid sm:grid-cols-2 gap-5 mt-4">
          <InputGroup
            label="Organization / Company Name"
            type="text"
            id="company-name"
            value={fields.companyName}
            onChange={(e) => onFieldChange("companyName", e.target.value)}
            maxLength={150}
            required
          />
          <InputGroup
            label="Primary Contact Email"
            type="email"
            id="tender-email"
            value={fields.tenderEmail}
            onChange={(e) => onFieldChange("tenderEmail", e.target.value)}
            maxLength={254}
            required
          />
        </div>
      </div>

      <div>
        <SectionHeader title="Technical Proposal (Document Upload)" />
        <div className="bg-slate-50/70 p-5 rounded-2xl border border-dashed border-slate-300 mt-3">
          <FileUploadInput
            label="Upload Technical Proposal (.pdf, .doc, .docx)"
            id="tender-proposal"
            fileName={formData.proposal?.name}
            onChange={(file) => onProposalChange(file)}
            onRemove={() => onProposalChange(null)}
          />
          <p className="text-xs text-slate-500 mt-2.5">
            PDF, DOC, or DOCX format, max 5MB.
          </p>
        </div>
      </div>
    </div>
  );
};
