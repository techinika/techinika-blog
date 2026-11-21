"use client";

import React from "react";
import { List, Search, X } from "lucide-react";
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
  <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs mb-10">
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
      <div className="relative md:col-span-2">
        <label htmlFor="opportunity-search" className="sr-only">
          Search opportunities
        </label>
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          id="opportunity-search"
          type="text"
          placeholder="Search by title, organization, or location..."
          value={searchTerm}
          onChange={(e) => onSearchTermChange(e.target.value)}
          className="w-full pl-10 pr-9 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors text-sm text-slate-900 placeholder:text-slate-400"
        />
        {searchTerm && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => onSearchTermChange("")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="relative">
        <label htmlFor="opportunity-type-filter" className="sr-only">
          Filter by opportunity type
        </label>
        <select
          id="opportunity-type-filter"
          value={selectedType}
          onChange={(e) => onSelectedTypeChange(e.target.value)}
          className="w-full pl-4 pr-10 py-2.5 border border-slate-200 rounded-xl appearance-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors bg-white text-sm font-medium text-slate-800 cursor-pointer"
        >
          {OPPORTUNITY_TYPES.map((type) => (
            <option key={type} value={type}>
              {type === "All" ? "All Opportunity Types" : type}
            </option>
          ))}
        </select>
        <List className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
      </div>
    </div>
  </div>
);
