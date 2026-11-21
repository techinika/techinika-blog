"use client";

import React from "react";
import { Lightbulb } from "lucide-react";
import { Opportunity } from "@/types/opportunity";

interface ApplicationTipsProps {
  opportunity: Opportunity | null;
}

export const ApplicationTips: React.FC<ApplicationTipsProps> = ({
  opportunity,
}) => {
  const bestCandidate = opportunity?.hints?.bestCandidate?.trim();
  const winningTips = Array.isArray(opportunity?.hints?.winningTips)
    ? opportunity.hints.winningTips.filter((t) => Boolean(t?.trim()))
    : [];

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-6">
      <div className="flex items-center gap-2.5 text-lg font-extrabold text-slate-950">
        <Lightbulb className="w-5 h-5 text-amber-500 shrink-0" />
        <span>Application Tips</span>
      </div>

      {bestCandidate ? (
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
            Ideal {opportunity?.type} Profile
          </h3>
          <p className="text-slate-700 bg-amber-50/60 p-4 rounded-xl border border-amber-200/70 text-sm leading-relaxed">
            {bestCandidate}
          </p>
        </div>
      ) : (
        <p className="text-sm text-slate-500">
          Tailor your application to highlight relevant skills and measurable outcomes.
        </p>
      )}

      {winningTips.length > 0 && (
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
            Key Tips
          </h3>
          <ul className="space-y-2.5 text-slate-700">
            {winningTips.map((tip, index) => (
              <li key={index} className="flex items-start gap-2.5 text-sm leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
