"use client";

import { generateSlug, isExpired } from "@/lib/utils";
import { Opportunity } from "@/types/article";
import { formatDistanceToNow } from "date-fns";
import { Calendar } from "lucide-react";
import Link from "next/link";

export const OpportunityCard: React.FC<{ opportunity: Opportunity }> = ({
  opportunity,
}) => {
    console.log(opportunity)
  const expired = isExpired(new Date(opportunity.expires_at ?? new Date()));

  return (
    <Link
      href={`/opportunities/${
        opportunity?.slug ??
        generateSlug(opportunity?.title) + "-" + opportunity?.id
      }`}
      className={`
      bg-white p-6 rounded-xl shadow-lg transition-all duration-300
      hover:shadow-xl border ${
        expired
          ? "border-gray-200 opacity-70"
          : "border-blue-100 hover:scale-[1.01]"
      }
      flex flex-col space-y-3
    `}
    >
      <div className="flex justify-between items-start">
        <h3
          className={`text-xl font-semibold ${
            expired ? "text-gray-500" : "text-gray-800"
          }`}
        >
          {opportunity.title}
        </h3>

        {/* Type Badge */}
        <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700">
          {opportunity.type}
        </span>
      </div>

      <p className={`text-sm ${expired ? "text-gray-400" : "text-gray-600"}`}>
        {opportunity.organization}
      </p>

      <p className="text-sm text-gray-500 line-clamp-2">
        {opportunity.description}
      </p>

      <div className="flex items-center justify-between pt-2 border-t border-gray-100">
        {/* Expiry Date */}
        <div
          className={`flex items-center space-x-1 ${
            expired ? "text-red-500" : "text-green-600"
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span className="text-sm font-medium">
            {expired ? "Expired " : "Expires"}{" "}
            {formatDistanceToNow(opportunity.expires_at ?? new Date(), {
              addSuffix: true,
            })}
          </span>
        </div>

        {/* Status Badge */}
        <span
          className={`
          text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider
          ${
            expired
              ? "bg-gray-100 text-gray-500"
              : "bg-green-100 text-green-700"
          }
        `}
        >
          {expired ? "Expired" : "Active"}
        </span>
      </div>
    </Link>
  );
};
