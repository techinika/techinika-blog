import React from "react";
import { CheckCircle2 } from "lucide-react";

export default function RegistrationProgress({ step }: { step: number }) {
  return (
    <div className="flex items-center justify-center mb-8 gap-2 md:gap-4">
      {[1, 2, 3].map((i) => (
        <React.Fragment key={i}>
          <div
            className={`flex items-center gap-2 ${
              step >= i ? "text-primary font-bold" : "text-slate-400"
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${
                step >= i ? "border-primary bg-blue-50" : "border-slate-200"
              }`}
            >
              {step > i ? <CheckCircle2 size={16} /> : i}
            </div>
            <span className="hidden md:inline text-sm">
              {i === 1 ? "Tickets" : i === 2 ? "Your Info" : "Checkout"}
            </span>
          </div>
          {i < 3 && (
            <div
              className={`w-8 md:w-16 h-0.5 ${
                step > i ? "bg-primary" : "bg-slate-200"
              }`}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
