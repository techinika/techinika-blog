"use client";

import React from "react";
import { Plus } from "lucide-react";
import { PortfolioChip } from "../../ui/chip";
import { FileUploadInput } from "../../ui/upload-input";
import { TextAreaGroup } from "../../ui/textarea-group";
import { InputGroup } from "../../ui/input-group";
import { SectionHeader } from "./SectionHeader";

interface ApplicationFormProps {
  formData: {
    name: string;
    email: string;
    phone: string;
    location: string;
    cover_letter: string;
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
            onChange={(file) => onResumeChange(file)}
            onRemove={() => onResumeChange(null)}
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
                onRemove={onRemovePortfolio}
              />
            ))}
          </div>
          <div className="flex mt-4">
            <input
              type="url"
              placeholder="Add Link (e.g., github.com/user)"
              value={formData.newPortfolioLink}
              onChange={(e) => onNewPortfolioLinkChange(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && onAddPortfolio()}
              className="grow p-3 border border-gray-300 rounded-l-lg focus:ring-primary focus:border-primary"
            />
            <button
              type="button"
              onClick={onAddPortfolio}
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
              onChange={(f) => onSupportingDocChange(f, index)}
              onRemove={() => onRemoveSupportingDoc(index)}
            />
          ))}
          <p className="text-sm text-gray-500 mt-2">
            Max 3 optional files. PDF preferred.
          </p>
        </div>
      </div>
    );
  }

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
      <div className="bg-white p-6 rounded-xl border border-dashed border-gray-300">
        <FileUploadInput
          label="Click to upload your Technical Proposal (.pdf, .docx)"
          id="tender-proposal"
          fileName={formData.proposal?.name}
          onChange={(file) => onProposalChange(file)}
          onRemove={() => onProposalChange(null)}
        />
      </div>
    </div>
  );
};
