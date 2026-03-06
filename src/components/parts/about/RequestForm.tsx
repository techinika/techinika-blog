"use client";

import { useState } from "react";

import { Check, Loader2, Send, X } from "lucide-react";
import { PackageItem, ServiceRequest } from "@/types/about";
import { sendRequest } from "@/supabase/crud/INSERT/contact";
import { InputGroup } from "@/components/ui/input-group";
import { TextAreaGroup } from "@/components/ui/textarea-group";

export const RequestForm: React.FC<{
  selectedPackage: PackageItem;
  onCancel: () => void;
}> = ({ selectedPackage, onCancel }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatus("idle");

    const form = e.target as HTMLFormElement;

    const data: ServiceRequest = {
      package_id: selectedPackage.id,
      package_title: selectedPackage.title,
      package_price: selectedPackage.price,
      name: (form.querySelector("#req-name") as HTMLInputElement).value,
      email: (form.querySelector("#req-email") as HTMLInputElement).value,
      company: (form.querySelector("#req-company") as HTMLInputElement).value,
      phone: (form.querySelector("#req-phone") as HTMLInputElement).value,
      details: (form.querySelector("#req-details") as HTMLTextAreaElement)
        .value,
    };

    try {
      await sendRequest(data);
      setStatus("success");
    } catch (err) {
      setStatus("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (status === "success") {
    return (
      <div className="p-10 bg-green-50 border border-green-200 rounded-xl text-center shadow-inner">
        <Check className="w-10 h-10 text-green-600 mx-auto mb-4" />
        <h3 className="text-2xl font-bold text-green-700">Request Sent!</h3>
        <p className="text-gray-600 mt-2">
          Thank you for your interest in the <b>{selectedPackage.title}</b>. We
          will review your request and get back to you within 24 hours.
        </p>
        <button
          onClick={onCancel}
          className="mt-6 text-sm text-primary hover:text-primary flex items-center mx-auto"
        >
          <X className="w-4 h-4 mr-1" /> View other packages
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 sm:p-8 rounded-xl shadow-xl border border-gray-100">
      <div className="flex justify-between items-start border-b pb-4 mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          Request Quote for:{" "}
          <span className="text-primary">{selectedPackage.title}</span>
        </h2>
        <button
          onClick={onCancel}
          className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600"
          title="Cancel Selection"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="p-4 bg-blue-50 rounded-lg text-sm border-l-4 border-primary">
          <p className="font-semibold text-gray-800">
            Price Estimate: {selectedPackage.price}
          </p>
          <p className="text-gray-600">{selectedPackage.description}</p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <InputGroup label="Your Name" type="text" id="req-name" required />
          <InputGroup
            label="Email Address"
            type="email"
            id="req-email"
            required
          />
          <InputGroup
            label="Company/Organization"
            type="text"
            id="req-company"
          />
          <InputGroup label="Phone Number" type="tel" id="req-phone" />
        </div>

        <TextAreaGroup
          label="Tell us about your project and requirements (e.g., specific dates, target audience, preferred language)"
          id="req-details"
          required
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className={`mt-4 w-full py-3 px-4 rounded-full text-white font-semibold transition duration-300 flex items-center justify-center 
                        ${
                          isSubmitting
                            ? "bg-primary cursor-not-allowed"
                            : "bg-primary hover:bg-primary shadow-md"
                        }
                    `}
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
