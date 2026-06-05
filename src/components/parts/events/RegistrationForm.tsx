import React from "react";
import { Info, ChevronLeft, ChevronRight } from "lucide-react";

interface Props {
  mergedFormFields: any[];
  formAnswers: Record<string, any>;
  formErrors: Record<string, string>;
  handleFieldChange: (fieldId: string, value: any) => void;
  setFormErrors: React.Dispatch<
    React.SetStateAction<Record<string, string>>
  >;
  eventDetails: any;
  handleBack: () => void;
  handleNext: () => void;
  hasMissingRequiredFields: boolean;
}

export default function RegistrationForm({
  mergedFormFields,
  formAnswers,
  formErrors,
  handleFieldChange,
  setFormErrors,
  eventDetails,
  handleBack,
  handleNext,
  hasMissingRequiredFields,
}: Props) {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4">
      <div className="flex items-center gap-2 mb-6">
        <button
          onClick={handleBack}
          className="p-2 hover:bg-slate-100 rounded-lg text-slate-500"
        >
          <ChevronLeft size={20} />
        </button>
        <h2 className="text-xl font-bold">Registration Details</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {mergedFormFields.map((field) => (
          <div key={field.id} className="flex flex-col">
            <label className="text-sm font-semibold text-slate-700 mb-1.5">
              {field.label}
              {field.is_required && (
                <span className="text-red-500 ml-1">*</span>
              )}
            </label>

            {field.field_type === "select" && (
              <select
                className="w-full p-3 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-blue-500/20 outline-none"
                value={formAnswers[field.id] ?? ""}
                onChange={(e) => {
                  handleFieldChange(field.id, e.target.value);
                  if (formErrors[field.id]) {
                    setFormErrors((prev) => {
                      const copy = { ...prev };
                      delete copy[field.id];
                      return copy;
                    });
                  }
                }}
              >
                <option value="">Select option...</option>
                {field.options?.map((opt: string) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            )}

            {field.field_type === "textarea" && (
              <textarea
                rows={4}
                placeholder={field.placeholder ?? ""}
                className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500/20 outline-none"
                value={formAnswers[field.id] ?? ""}
                onChange={(e) => {
                  handleFieldChange(field.id, e.target.value);
                  if (formErrors[field.id]) {
                    setFormErrors((prev) => {
                      const copy = { ...prev };
                      delete copy[field.id];
                      return copy;
                    });
                  }
                }}
              />
            )}

            {["text", "email", "number", "phone"].includes(
              field.field_type,
            ) && (
              <input
                type={field.field_type}
                placeholder={field.placeholder ?? `Enter ${field.label}`}
                className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500/20 outline-none"
                value={formAnswers[field.id] ?? ""}
                onChange={(e) => {
                  handleFieldChange(field.id, e.target.value);
                  if (formErrors[field.id]) {
                    setFormErrors((prev) => {
                      const copy = { ...prev };
                      delete copy[field.id];
                      return copy;
                    });
                  }
                }}
              />
            )}
            {formErrors[field.id] && (
              <p className="text-xs text-red-500 mt-1">
                {formErrors[field.id]}
              </p>
            )}
          </div>
        ))}
      </div>

      {eventDetails?.requires_approval && (
        <div className="mt-8 p-4 bg-amber-50 rounded-xl border border-amber-100 flex gap-3 text-amber-800 text-sm">
          <Info className="shrink-0" size={18} />
          <p>
            This event requires host approval. You will be notified once
            your registration is reviewed.
          </p>
        </div>
      )}

      <div className="flex justify-between mt-10">
        <button
          onClick={handleBack}
          className="px-6 py-3 font-bold text-slate-500 hover:text-slate-800 transition-colors"
        >
          Back
        </button>

        <button
          onClick={handleNext}
          className="bg-primary text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-primary/80 transition-all shadow-lg shadow-blue-200"
          disabled={hasMissingRequiredFields}
        >
          Review Order <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
