"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  Search,
  Filter,
  Trophy,
  Building,
  ChevronDown,
  MapPin,
  Cpu,
  X,
  RotateCcw,
  Activity,
} from "lucide-react";
import Loading from "@/app/loading";
import { CompanyRole, FeaturedStartup } from "@/types/company";
import { getFeaturedStartups } from "@/supabase/crud/GET/company";
import { CompanyCard } from "@/components/parts/companies/CompanyCard";
import { isCompanyDiscontinued } from "@/lib/utils";

interface CompaniesShowcasePageProps {
  initialCompanies?: FeaturedStartup[];
}

const CompaniesShowcasePage: React.FC<CompaniesShowcasePageProps> = ({
  initialCompanies,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<CompanyRole | "All">("All");
  const [industryFilter, setIndustryFilter] = useState<string>("All");
  const [cityFilter, setCityFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<"All" | "active" | "discontinued">("All");
  const [companies, setCompanies] = useState<FeaturedStartup[]>(
    initialCompanies ?? [],
  );
  const [loading, setLoading] = useState(initialCompanies === undefined);

  useEffect(() => {
    if (initialCompanies !== undefined) {
      setCompanies(initialCompanies);
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await getFeaturedStartups();
        setCompanies(data ?? []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [initialCompanies]);

  const uniqueIndustries = useMemo(
    () =>
      Array.from(
        new Set(companies.map((c) => c.industry).filter(Boolean)),
      ).sort(),
    [companies],
  );

  const uniqueCities = useMemo(
    () =>
      Array.from(
        new Set(companies.map((c) => c.country).filter(Boolean)),
      ).sort(),
    [companies],
  );

  const hasActiveFilters =
    searchTerm.trim() !== "" ||
    roleFilter !== "All" ||
    industryFilter !== "All" ||
    cityFilter !== "All" ||
    statusFilter !== "All";

  const resetFilters = () => {
    setSearchTerm("");
    setRoleFilter("All");
    setIndustryFilter("All");
    setCityFilter("All");
    setStatusFilter("All");
  };

  const { featuredCompanies, otherCompanies, totalMatching } = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();
    const list = companies.filter(
      (c) =>
        (roleFilter === "All" || (c.roles ?? []).includes(roleFilter)) &&
        (industryFilter === "All" || c.industry === industryFilter) &&
        (cityFilter === "All" || c.country === cityFilter) &&
        (statusFilter === "All" ||
          (statusFilter === "discontinued"
            ? isCompanyDiscontinued(c)
            : !isCompanyDiscontinued(c))) &&
        (query === "" ||
          c.name.toLowerCase().includes(query) ||
          (c.industry ?? "").toLowerCase().includes(query) ||
          (c.description ?? "").toLowerCase().includes(query)),
    );

    const featured = list.filter((c) => c?.is_featured).slice(0, 6);
    const featuredIds = new Set(featured.map((c) => c.id));
    const regular = list
      .filter((c) => !featuredIds.has(c.id))
      .sort((a, b) => a.name.localeCompare(b.name));

    return {
      featuredCompanies: featured,
      otherCompanies: regular,
      totalMatching: list.length,
    };
  }, [searchTerm, roleFilter, industryFilter, cityFilter, statusFilter, companies]);

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <header className="bg-slate-950 text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-blue-300 text-xs font-semibold uppercase tracking-[0.14em] mb-3">
                <Building size={14} /> Ecosystem Directory
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold mb-3 leading-tight tracking-tight">
                Tech Ecosystem Companies
              </h1>
              <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
                Discover startups, hiring teams, event organizers, and leading
                technology companies shaping Rwanda and the region.
              </p>
            </div>

            <div className="flex items-center gap-6 bg-slate-900 border border-slate-800 rounded-2xl px-6 py-4 w-fit shrink-0">
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold tabular-nums">
                  {companies.length}
                </p>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Companies
                </p>
              </div>
              <div className="w-px h-10 bg-slate-800" />
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold tabular-nums">
                  {uniqueIndustries.length}
                </p>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Industries
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-12">
        <section
          aria-label="Filter companies"
          className="bg-white p-4 sm:p-5 rounded-2xl shadow-xs border border-slate-200/80"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                aria-label="Search company name or industry"
                placeholder="Search company or industry..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-9 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
              />
              {searchTerm && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="relative">
              <Filter className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <select
                aria-label="Filter by role"
                value={roleFilter}
                onChange={(e) =>
                  setRoleFilter(e.target.value as CompanyRole | "All")
                }
                className="w-full appearance-none pl-10 pr-8 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
              >
                <option value="All">All Roles</option>
                <option value="Hiring">Hiring</option>
                <option value="Event Organizer">Event Organizer</option>
                <option value="Startup Company">Startup Company</option>
                <option value="Partner">Partner</option>
                <option value="Other">Other</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <div className="relative">
              <Cpu className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <select
                aria-label="Filter by industry"
                value={industryFilter}
                onChange={(e) => setIndustryFilter(e.target.value)}
                className="w-full appearance-none pl-10 pr-8 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
              >
                <option value="All">All Industries</option>
                {uniqueIndustries.map((industry) => (
                  <option key={industry} value={industry}>
                    {industry}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <select
                aria-label="Filter by location"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="w-full appearance-none pl-10 pr-8 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
              >
                <option value="All">All Locations</option>
                {uniqueCities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <div className="relative">
              <Activity className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value as "All" | "active" | "discontinued",
                  )
                }
                className="w-full appearance-none pl-10 pr-8 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
              >
                <option value="All">All Statuses</option>
                <option value="active">Active</option>
                <option value="discontinued">Discontinued</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 font-medium">
            <span className="tabular-nums">
              Showing {totalMatching}{" "}
              {totalMatching === 1 ? "company" : "companies"}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-primary font-semibold hover:underline"
              >
                <RotateCcw size={13} /> Reset filters
              </button>
            )}
          </div>
        </section>

        {totalMatching === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200/80 shadow-xs px-6">
            <Building className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h2 className="text-xl font-bold text-slate-900">
              No companies match your filters
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
              Try adjusting your search query or resetting your role, industry,
              or location filters.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-950 text-white text-sm font-semibold hover:bg-primary transition-colors"
              >
                <RotateCcw size={14} /> Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            {featuredCompanies.length > 0 && (
              <section>
                <div className="flex items-center gap-2.5 mb-5">
                  <Trophy className="w-5 h-5 text-amber-500" />
                  <h2 className="text-2xl font-extrabold text-slate-950 tracking-tight">
                    Featured Companies
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {featuredCompanies.map((company) => (
                    <CompanyCard
                      key={company.id}
                      company={company}
                      isFeatured={true}
                    />
                  ))}
                </div>
              </section>
            )}

            {otherCompanies.length > 0 && (
              <section>
                <div className="flex items-center gap-2.5 mb-5">
                  <Building className="w-5 h-5 text-primary" />
                  <h2 className="text-2xl font-extrabold text-slate-950 tracking-tight">
                    {featuredCompanies.length > 0
                      ? "Ecosystem Directory"
                      : "All Ecosystem Companies"}
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {otherCompanies.map((company) => (
                    <CompanyCard key={company.id} company={company} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default CompaniesShowcasePage;
