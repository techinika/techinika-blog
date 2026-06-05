"use client";

import React from "react";
import { List, Search, Sliders } from "lucide-react";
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
  <div className="bg-white p-6 rounded-xl shadow-xl border border-gray-100 mb-10 -mt-16 relative">
    <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
      <Sliders className="w-6 h-6 mr-2 text-primary" /> Filter Listings
    </h2>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="relative col-span-1 md:col-span-2">
        <input
          type="text"
          placeholder="Search by title, organization, or description..."
          value={searchTerm}
          onChange={(e) => onSearchTermChange(e.target.value)}
          className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-primary focus:border-primary transition duration-150 text-base shadow-sm"
        />
        <Search className="w-5 h-5 absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
      </div>

      <div>
        <div className="relative">
          <select
            value={selectedType}
            onChange={(e) => onSelectedTypeChange(e.target.value)}
            className="w-full pl-4 pr-10 py-3 border border-gray-300 rounded-xl appearance-none focus:ring-primary focus:border-primary transition duration-150 bg-white text-base shadow-sm cursor-pointer"
          >
            {OPPORTUNITY_TYPES.map((type) => (
              <option key={type} value={type}>
                {type === "All" ? "All Types" : type}
              </option>
            ))}
          </select>
          <List className="w-5 h-5 absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
        </div>
      </div>
    </div>
  </div>
);
