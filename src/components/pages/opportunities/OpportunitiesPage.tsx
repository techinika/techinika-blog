"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { Zap, Clock, AlertTriangle, TrendingUp } from "lucide-react";
import { isExpired, parseSafeDate, serializeJsonLd } from "@/lib/utils";
import Loading from "@/app/loading";
import { Opportunity } from "@/types/opportunity";
import {
  getOpportunities,
  getUpcomingOpportunities,
} from "@/supabase/crud/GET/opportunity";
import { getLatestArticles } from "@/supabase/crud/GET/article";
import { OpportunityCard } from "@/components/parts/opportunities/OpportunityCard";
import LatestArticlesSection from "@/components/parts/articles/LatestArticlesSection";
import { OpportunityFilters } from "@/components/parts/opportunities/OpportunityFilters";

interface OpportunitiesPageProps {
  initialOpportunities?: Opportunity[];
  initialLatestArticles?: any[];
  showExpiredInitially?: boolean;
}

const jsonSchema = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "Global Opportunity Hub | Techinika",
  description:
    "Find the latest technology jobs, grants, tenders, and internships.",
  url: "https://techinika.com/opportunities",
};

function isOpportunityExpired(opp: Opportunity): boolean {
  const parsed = parseSafeDate(opp.expires_at);
  if (!parsed) return false;
  return isExpired(parsed);
}

const OpportunitiesPage: React.FC<OpportunitiesPageProps> = ({
  initialOpportunities,
  initialLatestArticles = [],
  showExpiredInitially = true,
}) => {
  const hasInitialData = initialOpportunities !== undefined;
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("All");
  const [opportunities, setOpportunities] =
    useState<Opportunity[]>(initialOpportunities ?? []);
  const [loading, setLoading] = useState(!hasInitialData);
  const [latestArticles, setLatestArticles] = useState<any[]>(
    initialLatestArticles,
  );
  const [showExpired, setShowExpired] = useState(showExpiredInitially);
  const [expiredLoaded, setExpiredLoaded] = useState(showExpiredInitially);
  const [loadingExpired, setLoadingExpired] = useState(false);

  useEffect(() => {
    if (hasInitialData) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const [opp, latest] = await Promise.all([
          getUpcomingOpportunities(),
          getLatestArticles(),
        ]);
        setLatestArticles(latest ?? []);
        setOpportunities(opp ?? []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [hasInitialData]);

  const loadExpiredOpportunities = useCallback(async () => {
    if (expiredLoaded) return;
    setLoadingExpired(true);
    try {
      const allOpp = await getOpportunities();
      setOpportunities(allOpp ?? []);
      setExpiredLoaded(true);
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingExpired(false);
    }
  }, [expiredLoaded]);

  const handleShowExpiredChange = (show: boolean) => {
    if (show && !expiredLoaded) {
      loadExpiredOpportunities().then(() => setShowExpired(show));
    } else {
      setShowExpired(show);
    }
  };

  const resetFilters = () => {
    setSearchTerm("");
    setSelectedType("All");
  };

  const { active, expired } = useMemo(() => {
    const lowerSearchTerm = searchTerm.trim().toLowerCase();

    const filtered = opportunities.filter((opp) => {
      const title = (opp.title ?? "").toLowerCase();
      const description = (opp.description ?? "").toLowerCase();
      const org = (opp.organization ?? opp.company?.name ?? "").toLowerCase();
      const location = (opp.location ?? "").toLowerCase();

      const matchesSearch =
        !lowerSearchTerm ||
        title.includes(lowerSearchTerm) ||
        description.includes(lowerSearchTerm) ||
        org.includes(lowerSearchTerm) ||
        location.includes(lowerSearchTerm);

      const matchesType = selectedType === "All" || opp.type === selectedType;

      return matchesSearch && matchesType;
    });

    const activeOpportunities = filtered
      .filter((opp) => !isOpportunityExpired(opp))
      .sort((a, b) => {
        const aTime =
          parseSafeDate(a.expires_at)?.getTime() ?? Number.POSITIVE_INFINITY;
        const bTime =
          parseSafeDate(b.expires_at)?.getTime() ?? Number.POSITIVE_INFINITY;
        return aTime - bTime;
      });

    const expiredOpportunities = filtered
      .filter((opp) => isOpportunityExpired(opp))
      .sort((a, b) => {
        const aTime =
          parseSafeDate(a.expires_at)?.getTime() ?? Number.NEGATIVE_INFINITY;
        const bTime =
          parseSafeDate(b.expires_at)?.getTime() ?? Number.NEGATIVE_INFINITY;
        return bTime - aTime;
      });

    return { active: activeOpportunities, expired: expiredOpportunities };
  }, [searchTerm, selectedType, opportunities]);

  const hasFilters = Boolean(searchTerm.trim() || selectedType !== "All");

  const renderOpportunities = useCallback(
    (list: Opportunity[], isActive: boolean) => {
      if (list.length === 0) {
        return (
          <div className="text-center py-14 px-6 bg-white rounded-2xl border border-slate-200/80">
            <AlertTriangle className="w-8 h-8 mx-auto mb-3 text-amber-500" />
            <p className="text-lg font-bold text-slate-900">
              {isActive
                ? "No active opportunities match your filters."
                : "No expired opportunities match your filters."}
            </p>
            <p className="text-sm text-slate-600 mt-1">
              Try adjusting your search keywords or selecting a different category.
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 px-5 py-2.5 rounded-xl bg-slate-950 text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
              >
                Reset Filters
              </button>
            )}
          </div>
        );
      }

      return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {list.map((opp: Opportunity) => (
            <OpportunityCard key={opp.id} opportunity={opp} />
          ))}
        </div>
      );
    },
    [hasFilters],
  );

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-slate-50/60 pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonSchema) }}
      />

      <header className="bg-slate-950 text-white py-14 sm:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 text-blue-300 text-xs font-semibold uppercase tracking-[0.14em] mb-3">
              <TrendingUp className="w-4 h-4" /> Career &amp; Funding
            </p>
            <h1 className="text-3xl sm:text-5xl font-extrabold mb-3 leading-tight tracking-tight">
              Global Opportunity Hub
            </h1>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
              Find technology jobs, grants, tenders, and internships across Rwanda&apos;s ecosystem and beyond.
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <OpportunityFilters
          searchTerm={searchTerm}
          onSearchTermChange={setSearchTerm}
          selectedType={selectedType}
          onSelectedTypeChange={setSelectedType}
        />

        <section className="mb-12">
          <div className="flex items-center gap-2.5 mb-6">
            <Zap className="w-5 h-5 text-emerald-600" />
            <h2 className="text-2xl font-extrabold text-slate-950 tracking-tight">
              Active Opportunities ({active.length})
            </h2>
          </div>
          {renderOpportunities(active, true)}
        </section>

        {showExpired && (
          <section className="mb-10">
            <div className="flex items-center gap-2.5 mb-6">
              <Clock className="w-5 h-5 text-slate-500" />
              <h2 className="text-2xl font-extrabold text-slate-950 tracking-tight">
                Expired Opportunities ({expired.length})
              </h2>
            </div>
            {renderOpportunities(expired, false)}
          </section>
        )}

        {!showExpired && (
          <div className="text-center mb-10">
            <button
              type="button"
              onClick={() => handleShowExpiredChange(true)}
              disabled={loadingExpired}
              className="px-6 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors disabled:opacity-60"
            >
              {loadingExpired ? "Loading Archive..." : "View Expired Opportunities"}
            </button>
          </div>
        )}

        <LatestArticlesSection latestArticles={latestArticles} limit={3} />
      </main>
    </div>
  );
};

export default OpportunitiesPage;
