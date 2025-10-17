"use client";

import React, { useState, useMemo, useEffect } from "react";
import { Search, Sliders, Zap, Clock, List } from "lucide-react";
import { googleAdsenseId, isExpired } from "@/lib/utils";
import {
  Opportunity,
  OPPORTUNITY_TYPES,
  OpportunityType,
} from "@/types/article";
import { OpportunityCard } from "../parts/OpportunityCard";
import { SubscriptionCTA } from "../parts/SubscriptionCTA";

const MOCK_OPPORTUNITIES: Opportunity[] = [
  {
    id: 1,
    title: "Senior Full-Stack Developer Position",
    description:
      "Build and maintain scalable web applications using Next.js and Tailwind.",
    type: "Job",
    organization: "Tech Innovations Inc.",
    expiresAt: new Date(Date.now() + 86400000 * 14), // Expires in 14 days
  },
  {
    id: 2,
    title: "Annual R&D Grant Application",
    description:
      "Funding available for research and development projects in sustainable energy.",
    type: "Grant",
    organization: "Global Climate Fund",
    expiresAt: new Date(Date.now() + 86400000 * 30), // Expires in 30 days
  },
  {
    id: 3,
    title: "Procurement Tender for Office Supplies",
    description:
      "Request for quotes for supplying stationary and office consumables for 1 year.",
    type: "Tender",
    organization: "City Council Administration",
    expiresAt: new Date(Date.now() - 86400000 * 5), // Expired 5 days ago
  },
  {
    id: 4,
    title: "Summer 2024 Design Internship",
    description:
      "Join our design team to work on real-world projects and build your portfolio.",
    type: "Internship",
    organization: "Creative Studios",
    expiresAt: new Date(Date.now() + 86400000 * 60), // Expires in 60 days
  },
  {
    id: 5,
    title: "Lead Data Scientist",
    description:
      "Seeking an experienced data scientist to lead our new AI division.",
    type: "Job",
    organization: "Data Insights Co.",
    expiresAt: new Date(Date.now() - 86400000 * 1), // Expired 1 day ago
  },
  {
    id: 6,
    title: "Community Outreach Fund",
    description: "Small grant for local non-profits focused on education.",
    type: "Grant",
    organization: "Local Development Trust",
    expiresAt: new Date(Date.now() + 86400000 * 7), // Expires in 7 days
  },
];

const OpportunitiesPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState<OpportunityType>("All");

  useEffect(() => {
    const script = document.createElement("script");
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${googleAdsenseId}`;
    script.async = true;
    script.crossOrigin = "anonymous";
    document.body.appendChild(script);

    script.onload = () => {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch (e) {
        console.error("Adsense push failed:", e);
      }
    };
  }, []);

  // Memoize the filtered and grouped list
  const { active, expired } = useMemo(() => {
    // 1. Filter based on Search Term and Type
    const filtered = MOCK_OPPORTUNITIES.filter((opp) => {
      const matchesSearch =
        opp.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        opp.description.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesType = selectedType === "All" || opp.type === selectedType;

      return matchesSearch && matchesType;
    });

    // 2. Group into Active and Expired
    const activeOpportunities = filtered.filter(
      (opp) => !isExpired(opp.expiresAt)
    );
    const expiredOpportunities = filtered.filter((opp) =>
      isExpired(opp.expiresAt)
    );

    // 3. Sort Active (Closest to expiry first) and Expired (Most recent expiry first)
    activeOpportunities.sort(
      (a, b) => a.expiresAt.getTime() - b.expiresAt.getTime()
    );
    expiredOpportunities.sort(
      (a, b) => b.expiresAt.getTime() - a.expiresAt.getTime()
    );

    return { active: activeOpportunities, expired: expiredOpportunities };
  }, [searchTerm, selectedType]);

  // Handle section rendering
  const renderOpportunities = (
    opportunities: Opportunity[],
    isActive: boolean
  ) => {
    if (opportunities.length === 0) {
      return (
        <div className="text-center py-10 text-gray-500">
          <List className="w-8 h-8 mx-auto mb-2" />
          <p>
            {isActive
              ? "No active opportunities match your filters."
              : "No expired opportunities found."}
          </p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {opportunities.map((opp) => (
          <OpportunityCard key={opp.id} opportunity={opp} />
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8 sm:p-4">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-2">
            Tech Opportunity Hub
          </h1>
          <p className="text-lg text-gray-500">
            Find the latest jobs, tenders, and grants tailored to your needs in
            technology industry.
          </p>
        </header>

        <div className="bg-white p-6 rounded-xl shadow-md mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <Sliders className="w-5 h-5 mr-2 text-indigo-600" /> Filters
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative col-span-1 md:col-span-2">
              <input
                type="text"
                placeholder="Search by title or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-150"
              />
              <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            </div>

            <div>
              <select
                value={selectedType}
                onChange={(e) =>
                  setSelectedType(e.target.value as OpportunityType)
                }
                className="w-full pl-3 pr-10 py-2 border border-gray-300 rounded-lg appearance-none focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 bg-white"
              >
                {OPPORTUNITY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
            <Zap className="w-6 h-6 mr-2 text-green-600" /> Active Opportunities
            ({active.length})
          </h2>
          {renderOpportunities(active, true)}
        </section>

        <section>
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
            <Clock className="w-6 h-6 mr-2 text-gray-500" /> Expired
            Opportunities ({expired.length})
          </h2>
          {renderOpportunities(expired, false)}
        </section>
        <SubscriptionCTA />
      </div>
    </div>
  );
};

export default OpportunitiesPage;
