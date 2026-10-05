"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  Search,
  Filter,
  Trophy,
  Zap,
  Building,
  ChevronDown,
  MapPin,
  Cpu,
} from "lucide-react";
import { googleAdsenseId } from "@/lib/utils";
import Loading from "@/app/loading";
import { CompanyRole, FeaturedStartup } from "@/types/company";
import { getFeaturedStartups } from "@/supabase/crud/GET/company";
import { CompanyCard } from "@/components/parts/companies/CompanyCard";
import { Breadcrumb } from "@/components/ui/breadcrumb";

const CompaniesShowcasePage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<CompanyRole | "All">("All");
  const [industryFilter, setIndustryFilter] = useState<string>("All");
  const [cityFilter, setCityFilter] = useState<string>("All");
  const [companies, setCompanies] = useState<FeaturedStartup[]>([]);
  const [loading, setLoading] = useState(true);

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

  const uniqueIndustries = Array.from(
    new Set(companies.map((c) => c.industry))
  ).sort();
  const uniqueCities = Array.from(
    new Set(companies.map((c) => c.country))
  ).sort();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await getFeaturedStartups();
        setCompanies(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const { featuredCompanies, otherCompanies } = useMemo(() => {
    const list = companies.filter(
      (c) =>
        (roleFilter === "All" || c.roles.includes(roleFilter)) &&
        (industryFilter === "All" || c.industry === industryFilter) &&
        (cityFilter === "All" || c.country === cityFilter) &&
        (searchTerm === "" ||
          c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c.industry.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const allFeatured = list.filter((c) => c?.is_featured);
    const featured = allFeatured.slice(0, 5);

    const featuredIds = featured.map((c) => c.id);
    const regular = list.filter(
      (c) => !c.is_featured || !featuredIds.includes(c.id)
    );

    regular.sort((a, b) => a.name.localeCompare(b.name));

    return {
      featuredCompanies: featured,
      otherCompanies: regular,
    };
  }, [searchTerm, roleFilter, industryFilter, cityFilter, companies]);

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      <div className="border-b border-gray-200 bg-white text-gray-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6"><Breadcrumb crumbs={[{ label: "Companies" }]} /></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-5xl font-extrabold mb-3 flex items-center">
            Our Tech Ecosystem Companies
          </h1>
          <p className="text-gray-500 text-xl">
            Discover the innovative startups, key partners, and leading
            organizations driving the future of technology across the continent.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search name or industry..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition duration-150"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Role Filter */}
            <div className="relative">
              <Filter className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <select
                value={roleFilter}
                onChange={(e) =>
                  setRoleFilter(e.target.value as CompanyRole | "All")
                }
                className="w-full appearance-none pl-10 pr-8 py-3 border border-gray-300 rounded-lg bg-white focus:ring-primary focus:border-primary transition duration-150"
              >
                <option value="All">Filter by Role (All)</option>
                <option value="Hiring">Hiring</option>
                <option value="Event Organizer">Event Organizer</option>
                <option value="Startup Company">Startup Company</option>
                <option value="Partner">Partner</option>
                <option value="Other">Other</option>
              </select>
              <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Industry Filter (New) */}
            <div className="relative">
              <Cpu className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <select
                value={industryFilter}
                onChange={(e) => setIndustryFilter(e.target.value)}
                className="w-full appearance-none pl-10 pr-8 py-3 border border-gray-300 rounded-lg bg-white focus:ring-pink-500 focus:border-pink-500 transition duration-150"
              >
                <option value="All">Filter by Tech Category (All)</option>
                {uniqueIndustries.map((industry) => (
                  <option key={industry} value={industry}>
                    {industry}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
            </div>

            {/* City Filter (New) */}
            <div className="relative">
              <MapPin className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <select
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="w-full appearance-none pl-10 pr-8 py-3 border border-gray-300 rounded-lg bg-white focus:ring-primary focus:border-primary transition duration-150"
              >
                <option value="All">Filter by City (All)</option>
                {uniqueCities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {featuredCompanies.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center border-b pb-2">
            <Trophy className="w-6 h-6 mr-3 text-yellow-500 fill-yellow-200" />{" "}
            Featured Companies ({featuredCompanies.length} / 5)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredCompanies.map((company) => (
              <CompanyCard
                key={company.id}
                company={company}
                isFeatured={true}
              />
            ))}
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center border-b pb-2">
          <Building className="w-6 h-6 mr-3 text-primary" /> All Ecosystem
          Members
        </h2>

        {otherCompanies.length + featuredCompanies.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {otherCompanies.map((company) => (
              <CompanyCard key={company.id} company={company} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-xl shadow-lg border border-gray-100">
            <Zap className="w-12 h-12 text-gray-400 mx-auto" />
            <p className="mt-4 text-xl font-semibold text-gray-900">
              No Companies Match Your Filters
            </p>
            <p className="mt-1 text-gray-500">
              Try adjusting your search query or selecting {`'All'`} options in
              the filters above.
            </p>
          </div>
        )}

        <div className="mt-12 text-center text-sm text-gray-400">
          Displaying {featuredCompanies.length + otherCompanies.length}{" "}
          companies based on current filters.
        </div>
      </div>
    </div>
  );
};

export default CompaniesShowcasePage;
