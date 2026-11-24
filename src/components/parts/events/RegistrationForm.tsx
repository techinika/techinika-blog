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
  const clearFieldError = (fieldId: string) => {
    if (formErrors[fieldId]) {
      setFormErrors((prev) => {
        const copy = { ...prev };
        delete copy[fieldId];
        return copy;
      });
    }
  };

  return (
    <div>
      <div className="flex items-center gap-2 mb-6">
        <button
          type="button"
          aria-label="Back to ticket selection"
          onClick={handleBack}
          className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors"
        >
          <ChevronLeft size={18} />
        </button>
        <h2 className="text-xl font-bold text-slate-950">
          Registration Details
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {mergedFormFields.map((field) => {
          const inputId = `reg-field-${field.id}`;
          const type = String(field.field_type || "text").toLowerCase();

          return (
            <div
              key={field.id}
              className={`flex flex-col ${
                type === "textarea" || type === "checkbox" ? "md:col-span-2" : ""
              }`}
            >
              {type !== "checkbox" && (
                <label
                  htmlFor={inputId}
                  className="text-sm font-semibold text-slate-700 mb-1.5"
                >
                  {field.label}
                  {field.is_required && (
                    <span className="text-red-500 ml-1">*</span>
                  )}
                </label>
              )}

              {type === "select" && (
                <select
                  id={inputId}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                  value={formAnswers[field.id] ?? ""}
                  onChange={(e) => {
                    handleFieldChange(field.id, e.target.value);
                    clearFieldError(field.id);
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

              {type === "radio" && Array.isArray(field.options) && (
                <div className="flex flex-wrap gap-3 pt-1">
                  {field.options.map((opt: string) => (
                    <label
                      key={opt}
                      className="inline-flex items-center gap-2 text-sm text-slate-800 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name={inputId}
                        value={opt}
                        checked={formAnswers[field.id] === opt}
                        onChange={() => {
                          handleFieldChange(field.id, opt);
                          clearFieldError(field.id);
                        }}
                        className="accent-primary"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              )}

              {type === "checkbox" && (
                <label
                  htmlFor={inputId}
                  className="inline-flex items-start gap-2.5 text-sm text-slate-700 cursor-pointer pt-1"
                >
                  <input
                    id={inputId}
                    type="checkbox"
                    checked={Boolean(formAnswers[field.id])}
                    onChange={(e) => {
                      handleFieldChange(field.id, e.target.checked);
                      clearFieldError(field.id);
                    }}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-primary"
                  />
                  <span>
                    <span className="font-semibold text-slate-800">
                      {field.label}
                    </span>
                    {field.is_required && (
                      <span className="text-red-500 ml-1">*</span>
                    )}
                  </span>
                </label>
              )}

              {type === "textarea" && (
                <textarea
                  id={inputId}
                  rows={4}
                  placeholder={field.placeholder ?? ""}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none resize-y"
                  value={formAnswers[field.id] ?? ""}
                  onChange={(e) => {
                    handleFieldChange(field.id, e.target.value);
                    clearFieldError(field.id);
                  }}
                />
              )}

              {["text", "email", "number", "phone", "tel", "url", "date"].includes(
                type,
              ) && (
                <input
                  id={inputId}
                  type={type === "phone" ? "tel" : type}
                  placeholder={field.placeholder ?? `Enter ${field.label}`}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                  value={formAnswers[field.id] ?? ""}
                  onChange={(e) => {
                    handleFieldChange(field.id, e.target.value);
                    clearFieldError(field.id);
                  }}
                />
              )}

              {formErrors[field.id] && (
                <p className="text-xs text-red-600 mt-1 font-medium">
                  {formErrors[field.id]}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {eventDetails?.requires_approval && (
        <div className="mt-6 p-4 bg-amber-50/70 rounded-xl border border-amber-200 flex gap-3 text-amber-900 text-sm">
          <Info className="shrink-0 mt-0.5" size={16} />
          <p>
            This event requires organizer approval. You will receive an email
            notification once your registration is reviewed.
          </p>
        </div>
      )}

      <div className="flex justify-between items-center mt-8 pt-6 border-t border-slate-100">
        <button
          type="button"
          onClick={handleBack}
          className="px-5 py-2.5 text-sm font-semibold text-slate-600 hover:text-slate-950 transition-colors"
        >
          Back
        </button>

        <button
          type="button"
          onClick={handleNext}
          className="bg-primary text-white px-7 py-3 rounded-xl font-semibold text-sm flex items-center gap-2 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          disabled={hasMissingRequiredFields}
        >
          Review Details <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
