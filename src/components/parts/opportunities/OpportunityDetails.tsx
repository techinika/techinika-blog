"use client";

import React from "react";
import { Briefcase, Clock, MapPin, Star, Zap } from "lucide-react";
import { Opportunity } from "@/types/opportunity";
import { sanitizeHtml } from "@/lib/sanitize";

interface OpportunityDetailsProps {
  opportunity: Opportunity | null;
  isExpired: boolean;
  daysLeft: number;
}

export const OpportunityDetails: React.FC<OpportunityDetailsProps> = ({
  opportunity,
  isExpired,
  daysLeft,
}) => (
  <>
    <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg">
      <div className="flex items-start justify-between mb-4">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900">
          {opportunity?.title ?? ""}
        </h1>
        {opportunity?.featured && (
          <span className="flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full bg-yellow-100 text-yellow-700 shrink-0">
            <Star className="w-3 h-3 fill-yellow-500" /> Featured
          </span>
        )}
      </div>
      <p className="text-lg text-gray-600 mb-6">
        {opportunity?.description ?? ""}
      </p>
      <div className="space-y-4 text-gray-600">
        <div className="flex items-center space-x-2">
          <Briefcase className="w-5 h-5 text-primary" />
          <span className="font-medium">{opportunity?.type}</span>
        </div>
        <div className="flex items-center space-x-2">
          <MapPin className="w-5 h-5 text-primary" />
          <span>{opportunity?.location}</span>
        </div>
        {opportunity?.salary && (
          <div className="flex items-center space-x-2">
            <Zap className="w-5 h-5 text-primary" />
            <span>{opportunity?.salary}</span>
          </div>
        )}
        <div className="flex items-center space-x-2">
          <Clock
            className={`w-5 h-5 ${isExpired ? "text-red-500" : "text-green-500"}`}
          />
          <span
            className={`font-semibold ${
              isExpired ? "text-red-500" : "text-green-600"
            }`}
          >
            {isExpired ? "Expired" : `Expires in ${daysLeft} days`}
          </span>
        </div>
      </div>
    </div>

    <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold text-gray-900 mb-4 border-b pb-2">
        Full Opportunity Description
      </h2>
      <div
        className="prose max-w-none text-gray-700 leading-relaxed"
        dangerouslySetInnerHTML={{
          __html: sanitizeHtml(opportunity?.full_description ?? ""),
        }}
      />
    </div>

    {opportunity?.requirements && (
      <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg">
        <h2 className="text-2xl font-bold text-gray-900 mb-4 border-b pb-2">
          Requirements
        </h2>
        <div
          className="prose max-w-none text-gray-700 leading-relaxed"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(opportunity.requirements) }}
        />
      </div>
    )}

    {opportunity?.benefits && (
      <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg">
        <h2 className="text-2xl font-bold text-gray-900 mb-4 border-b pb-2">
          Benefits
        </h2>
        <div
          className="prose max-w-none text-gray-700 leading-relaxed"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(opportunity.benefits) }}
        />
      </div>
    )}
  </>
);
