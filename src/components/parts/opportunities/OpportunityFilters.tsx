"use client";

import React from "react";
import { Search, Sliders } from "lucide-react";
import { OPPORTUNITY_TYPES } from "@/types/opportunity";

interface OpportunityFiltersProps {
  searchTerm: string;
  onSearchTermChange: (value: string) => void;
  selectedType: string;
  onSelectedTypeChange: (value: string) => void;
}

export const OpportunityFilters: React.FC<OpportunityFiltersProps> = ({
  searchTerm,
  onSearchTermChange,
  selectedType,
  onSelectedTypeChange,
}) => (
  <form role="search" onSubmit={(e) => e.preventDefault()} className="bg-white p-6 rounded-xl border border-gray-200 space-y-5">
    <h2 className="text-base font-bold text-gray-900 flex items-center">
      <Sliders className="w-5 h-5 mr-2 text-primary" /> Filter Listings
    </h2>

    <div>
      <label htmlFor="opportunities-search" className="mb-1 block text-sm font-semibold text-gray-700">
        Search
      </label>
      <div className="relative">
        <input
          id="opportunities-search"
          type="search"
          placeholder="Title, organization, or description..."
          value={searchTerm}
          onChange={(e) => onSearchTermChange(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary transition text-sm"
        />
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
      </div>
    </div>

    <fieldset>
      <legend className="mb-2 text-sm font-semibold text-gray-700">Type</legend>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Opportunity type">
        {OPPORTUNITY_TYPES.map((type) => (
          <button
            key={type}
            type="button"
            role="radio"
            aria-checked={selectedType === type}
            onClick={() => onSelectedTypeChange(type)}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
              selectedType === type
                ? "border-primary bg-primary text-white"
                : "border-gray-200 bg-gray-50 text-gray-700 hover:border-primary hover:text-primary"
            }`}
          >
            {type === "All" ? "All Types" : type}
          </button>
        ))}
      </div>
    </fieldset>
  </form>
);
