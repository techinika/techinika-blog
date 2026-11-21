import React from "react";
import { Check } from "lucide-react";

const STEPS = [
  { id: 1, label: "Tickets" },
  { id: 2, label: "Your Info" },
  { id: 3, label: "Review" },
];

export default function RegistrationProgress({ step }: { step: number }) {
  return (
    <div className="flex items-center justify-center mb-8 gap-2 sm:gap-4">
      {STEPS.map((s, idx) => (
        <React.Fragment key={s.id}>
          <div
            className={`flex items-center gap-2 ${
              step >= s.id ? "text-slate-950 font-semibold" : "text-slate-400"
            }`}
          >
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold border ${
                step > s.id
                  ? "border-primary bg-primary text-white"
                  : step === s.id
                    ? "border-primary bg-blue-50 text-primary"
                    : "border-slate-200 bg-white text-slate-400"
              }`}
            >
              {step > s.id ? <Check size={14} /> : s.id}
            </div>
            <span className="hidden sm:inline text-sm">{s.label}</span>
          </div>
          {idx < STEPS.length - 1 && (
            <div
              className={`w-8 sm:w-14 h-px ${
                step > s.id ? "bg-primary" : "bg-slate-200"
              }`}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
