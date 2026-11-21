"use client";

import { useState } from "react";
import { AlertCircle, Check, Loader2, Send, X } from "lucide-react";
import { PackageItem, ServiceRequest } from "@/types/about";
import { sendRequest } from "@/supabase/crud/INSERT/contact";
import { InputGroup } from "@/components/ui/input-group";
import { TextAreaGroup } from "@/components/ui/textarea-group";

export const RequestForm: React.FC<{
  selectedPackage: PackageItem;
  onCancel: () => void;
}> = ({ selectedPackage, onCancel }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [phone, setPhone] = useState("");
  const [details, setDetails] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatus("idle");
    setErrorMessage(null);

    const data: ServiceRequest = {
      package_id: selectedPackage.id,
      package_title: selectedPackage.title,
      package_price: selectedPackage.price,
      name,
      email,
      company,
      phone,
      details,
    };

    try {
      await sendRequest(data);
      setStatus("success");
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Failed to submit your request. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (status === "success") {
    return (
      <div className="p-8 sm:p-10 bg-emerald-50 border border-emerald-200 rounded-2xl text-center">
        <Check className="w-10 h-10 text-emerald-600 mx-auto mb-4" />
        <h3 className="text-2xl font-bold text-emerald-800">Request Sent!</h3>
        <p className="text-slate-600 mt-2 max-w-md mx-auto text-sm sm:text-base">
          Thank you for your interest in <strong>{selectedPackage.title}</strong>.
          We will review your request and get back to you within 24 hours.
        </p>
        <button
          type="button"
          onClick={onCancel}
          className="mt-6 text-sm font-semibold text-primary hover:underline inline-flex items-center gap-1"
        >
          <X className="w-4 h-4" /> View other packages
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200/80">
      <div className="flex justify-between items-start border-b border-slate-200 pb-4 mb-6">
        <h2 className="text-2xl font-bold text-slate-950">
          Request Quote for:{" "}
          <span className="text-primary">{selectedPackage.title}</span>
        </h2>
        <button
          type="button"
          onClick={onCancel}
          className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600"
          title="Cancel Selection"
          aria-label="Cancel quote request"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="p-4 bg-blue-50/70 rounded-xl text-sm border border-blue-100">
          <p className="font-semibold text-slate-900">
            Price Estimate: {selectedPackage.price}
          </p>
          <p className="text-slate-600 mt-1">{selectedPackage.description}</p>
        </div>

        {status === "error" && errorMessage && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-4">
          <InputGroup
            label="Your Name"
            type="text"
            id="req-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <InputGroup
            label="Email Address"
            type="email"
            id="req-email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <InputGroup
            label="Company/Organization"
            type="text"
            id="req-company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
          <InputGroup
            label="Phone Number"
            type="tel"
            id="req-phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        <TextAreaGroup
          label="Tell us about your project and requirements (e.g., specific dates, target audience, preferred language)"
          id="req-details"
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          required
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-4 w-full py-3 px-4 rounded-xl bg-primary hover:bg-blue-700 text-white font-semibold transition flex items-center justify-center disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Sending Request...
            </>
          ) : (
            <>
              <Send className="w-5 h-5 mr-2" />
              Submit Request
            </>
          )}
        </button>
      </form>
    </div>
  );
};
