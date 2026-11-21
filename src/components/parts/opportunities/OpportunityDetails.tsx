"use client";

import React from "react";
import { Briefcase, Clock, MapPin, Star, Zap } from "lucide-react";
import { Opportunity } from "@/types/opportunity";
import { sanitizeHtml } from "@/lib/sanitize";
import { safeFormatDate } from "@/lib/utils";

interface OpportunityDetailsProps {
  opportunity: Opportunity | null;
  isExpired: boolean;
  daysLeft: number | null;
}

export const OpportunityDetails: React.FC<OpportunityDetailsProps> = ({
  opportunity,
  isExpired,
  daysLeft,
}) => {
  const deadlineLabel = (() => {
    if (daysLeft === null) return "Rolling / Open deadline";
    if (isExpired) return "Application period closed";
    if (daysLeft <= 0) return "Closes today";
    if (daysLeft === 1) return "Closes in 1 day";
    return `Closes in ${daysLeft} days (${safeFormatDate(opportunity?.expires_at, {
      month: "short",
      day: "numeric",
      year: "numeric",
    })})`;
  })();

  return (
    <>
      <section className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            {opportunity?.type}
          </span>
          {opportunity?.featured && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.12em] text-amber-700">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
              Featured
            </span>
          )}
        </div>

        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-950 tracking-tight leading-[1.15] mb-4">
          {opportunity?.title ?? ""}
        </h1>

        {opportunity?.description && (
          <p className="text-base sm:text-lg text-slate-600 mb-6 leading-relaxed">
            {opportunity.description}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-5 border-t border-slate-100 text-sm text-slate-700">
          <div className="flex items-center gap-2.5">
            <Briefcase className="w-4 h-4 text-primary shrink-0" />
            <span className="font-medium">
              {opportunity?.organization ||
                opportunity?.company?.name ||
                opportunity?.type}
            </span>
          </div>
          {opportunity?.location && (
            <div className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-primary shrink-0" />
              <span>{opportunity.location}</span>
            </div>
          )}
          {opportunity?.salary && (
            <div className="flex items-center gap-2.5">
              <Zap className="w-4 h-4 text-primary shrink-0" />
              <span>{opportunity.salary}</span>
            </div>
          )}
          <div className="flex items-center gap-2.5">
            <Clock
              className={`w-4 h-4 shrink-0 ${
                isExpired ? "text-red-600" : "text-emerald-600"
              }`}
            />
            <span
              className={`font-semibold ${
                isExpired ? "text-red-600" : "text-emerald-700"
              }`}
            >
              {deadlineLabel}
            </span>
          </div>
        </div>
      </section>

      <section className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs">
        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-950 tracking-tight mb-4">
          Full Opportunity Description
        </h2>
        <div
          className="prose prose-slate max-w-none text-slate-700 leading-relaxed"
          dangerouslySetInnerHTML={{
            __html: sanitizeHtml(opportunity?.full_description ?? ""),
          }}
        />
      </section>

      {opportunity?.requirements && (
        <section className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs">
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-950 tracking-tight mb-4">
            Requirements
          </h2>
          <div
            className="prose prose-slate max-w-none text-slate-700 leading-relaxed"
            dangerouslySetInnerHTML={{
              __html: sanitizeHtml(opportunity.requirements),
            }}
          />
        </section>
      )}

      {opportunity?.benefits && (
        <section className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs">
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-950 tracking-tight mb-4">
            Benefits
          </h2>
          <div
            className="prose prose-slate max-w-none text-slate-700 leading-relaxed"
            dangerouslySetInnerHTML={{
              __html: sanitizeHtml(opportunity.benefits),
            }}
          />
        </section>
      )}
    </>
  );
};
