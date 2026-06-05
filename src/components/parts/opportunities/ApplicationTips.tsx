"use client";

import React from "react";
import { Lightbulb } from "lucide-react";
import { Opportunity } from "@/types/opportunity";

interface ApplicationTipsProps {
  opportunity: Opportunity | null;
}

export const ApplicationTips: React.FC<ApplicationTipsProps> = ({
  opportunity,
}) => (
  <div className="sticky top-10 bg-white p-6 rounded-xl shadow-lg border border-yellow-100 space-y-6">
    <div className="flex items-center text-xl font-bold border-b pb-3 text-yellow-600">
      <Lightbulb className="w-6 h-6 mr-3" />
      Insider Tips & Hints
    </div>

    {opportunity?.hints?.bestCandidate ? (
      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-gray-800">
          Ideal {opportunity?.type} Profile:
        </h3>
        <p className="text-gray-600 bg-yellow-50 p-3 rounded-lg border-l-4 border-yellow-400 text-sm italic">
          {opportunity?.hints.bestCandidate}
        </p>
      </div>
    ) : (
      <p>No hints shared!</p>
    )}

    <div className="space-y-3 pt-4 border-t border-yellow-100">
      <h3 className="text-lg font-semibold text-gray-800">Winning Tips:</h3>
      {opportunity?.hints?.winningTips ? (
        <ul className="space-y-2 text-gray-600">
          {opportunity?.hints.winningTips.map((tip, index) => (
            <li key={index} className="flex items-start text-sm">
              <span className="text-yellow-500 font-bold text-lg mr-2">
                •
              </span>
              {tip}
            </li>
          ))}
        </ul>
      ) : (
        <p>No tips shared!</p>
      )}
    </div>
  </div>
);
