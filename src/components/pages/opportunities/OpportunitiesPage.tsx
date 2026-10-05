"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import {
  Zap,
  Clock,
  AlertTriangle,
  TrendingUp,
} from "lucide-react";
import { googleAdsenseId, isExpired } from "@/lib/utils";
import Loading from "@/app/loading";
import { Opportunity } from "@/types/opportunity";
import { getOpportunities, getUpcomingOpportunities } from "@/supabase/crud/GET/opportunity";
import { getLatestArticles } from "@/supabase/crud/GET/article";
import { OpportunityCard } from "@/components/parts/opportunities/OpportunityCard";
import LatestArticlesSection from "@/components/parts/articles/LatestArticlesSection";
import { OpportunityFilters } from "@/components/parts/opportunities/OpportunityFilters";
import { Breadcrumb } from "@/components/ui/breadcrumb";

interface OpportunitiesPageProps {
  initialOpportunities?: Opportunity[];
  initialLatestArticles?: any[];
  showExpiredInitially?: boolean;
}

const jsonSchema = {
  $schema:
    "[http://json-schema.org/draft-07/schema#](http://json-schema.org/draft-07/schema#)",
  title: "SEOMetadata",
  description:
    "Standardized metadata for SEO, Open Graph, and Twitter integration.",
  type: "object",
  required: ["title", "description", "canonicalUrl"],
  properties: {
    title: {
      type: "string",
      maxLength: 60,
      description:
        "Primary page title (appearing in browser tabs and search results).",
    },
    description: {
      type: "string",
      minLength: 50,
      maxLength: 160,
      description:
        "Short summary of the page content for search engine snippets.",
    },
    canonicalUrl: {
      type: "string",
      format: "uri",
      description:
        "The preferred URL for this page to prevent duplicate content issues.",
    },
    keywords: {
      type: "array",
      items: { type: "string" },
      description:
        "List of relevant keywords (though less significant for modern Google SEO).",
    },
    openGraph: {
      type: "object",
      properties: {
        title: { type: "string" },
        description: { type: "string" },
        type: {
          type: "string",
          enum: ["website", "article", "profile", "job_listing"],
          default: "website",
        },
        url: { type: "string", format: "uri" },
        images: {
          type: "array",
          items: {
            type: "object",
            properties: {
              url: { type: "string", format: "uri" },
              width: { type: "integer" },
              height: { type: "integer" },
              alt: { type: "string" },
            },
          },
        },
        siteName: { type: "string" },
      },
    },
    robots: {
      type: "object",
      properties: {
        index: { type: "boolean", default: true },
        follow: { type: "boolean", default: true },
        nocache: { type: "boolean", default: false },
      },
    },
  },
};

const OpportunitiesPage: React.FC<OpportunitiesPageProps> = ({
  initialOpportunities = [],
  initialLatestArticles = [],
  showExpiredInitially = true,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("All");
  const [opportunities, setOpportunities] = useState<Opportunity[]>(initialOpportunities);
  const [loading, setLoading] = useState(!initialOpportunities.length);
  const [latestArticles, setLatestArticles] = useState<any[]>(initialLatestArticles);
  const [showExpired, setShowExpired] = useState(showExpiredInitially);
  const [expiredLoaded, setExpiredLoaded] = useState(showExpiredInitially);
  const [loadingExpired, setLoadingExpired] = useState(false);
  const [page, setPage] = useState(1);

  React.useEffect(() => setPage(1), [searchTerm, selectedType]);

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

  useEffect(() => {
    if (initialOpportunities.length > 0) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const opp = await getUpcomingOpportunities();
        const latest = await getLatestArticles();
        setLatestArticles(latest ?? []);
        setOpportunities(opp);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const loadExpiredOpportunities = useCallback(async () => {
    if (expiredLoaded) return;
    setLoadingExpired(true);
    try {
      const allOpp = await getOpportunities();
      setOpportunities(allOpp);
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

  const { active, expired } = useMemo(() => {
    const filtered = opportunities.filter((opp) => {
      const lowerSearchTerm = searchTerm.toLowerCase();

      const matchesSearch =
        opp.title.toLowerCase().includes(lowerSearchTerm) ||
        opp.description.toLowerCase().includes(lowerSearchTerm);

      const matchesType = selectedType === "All" || opp.type === selectedType;

      return matchesSearch && matchesType;
    });

    const activeOpportunities = filtered.filter(
      (opp) => !isExpired(new Date(opp?.expires_at ?? new Date())),
    );
    const expiredOpportunities = filtered.filter((opp) =>
      isExpired(new Date(opp?.expires_at ?? new Date())),
    );

    activeOpportunities.sort((a, b) => {
      const aTime = a.expires_at
        ? new Date(a.expires_at).getTime()
        : Number.POSITIVE_INFINITY;
      const bTime = b.expires_at
        ? new Date(b.expires_at).getTime()
        : Number.POSITIVE_INFINITY;
      return aTime - bTime;
    });
    expiredOpportunities.sort((a, b) => {
      const aTime = a.expires_at
        ? new Date(a.expires_at).getTime()
        : Number.NEGATIVE_INFINITY;
      const bTime = b.expires_at
        ? new Date(b.expires_at).getTime()
        : Number.NEGATIVE_INFINITY;
      return bTime - aTime;
    });

    return { active: activeOpportunities, expired: expiredOpportunities };
  }, [searchTerm, selectedType, opportunities]);

  const renderOpportunities = useCallback(
    (opportunities: Opportunity[], isActive: boolean) => {
      if (opportunities.length === 0) {
        return (
          <div className="text-center py-16 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-200">
            <AlertTriangle className="w-8 h-8 mx-auto mb-3 text-yellow-500" />
            <p className="text-lg font-medium">
              {isActive
                ? "No active opportunities match your filters."
                : "No expired opportunities found matching your criteria."}
            </p>
            <p className="text-sm mt-1">Try adjusting the search or filters.</p>
          </div>
        );
      }

      return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {opportunities.map((opp: Opportunity) => (
            <OpportunityCard key={opp.id} opportunity={opp} />
          ))}
        </div>
      );
    },
    [],
  );

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonSchema) }}
      />

      <header className="border-b border-gray-200 bg-white text-gray-900 py-12 mb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6"><Breadcrumb crumbs={[{ label: "Opportunities" }]} /></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-gray-500 flex items-center text-sm font-semibold mb-2">
            <TrendingUp className="w-4 h-4 mr-1.5" /> CAREER & FUNDING
          </p>
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-2 tracking-tight">
            Global Opportunity Hub
          </h1>
          <p className="text-lg text-gray-500">
            Find the latest jobs, grants, tenders, and internships tailored to
            your needs in the technology industry.
          </p>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-3">
        <div className="sticky top-20">
        <OpportunityFilters
          searchTerm={searchTerm}
          onSearchTermChange={setSearchTerm}
          selectedType={selectedType}
          onSelectedTypeChange={setSelectedType}
        />
        </div>
        </div>
        <div className="lg:col-span-9">
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center border-b pb-2">
            <Zap className="w-6 h-6 mr-2 text-green-600" /> Active Opportunities
            <span className="ml-3 text-lg font-extrabold text-green-600">
              ({active.length})
            </span>
          </h2>
          {renderOpportunities(active.slice((page - 1) * 9, page * 9), true)}
          {Math.ceil(active.length / 9) > 1 && (
            <div className="mt-8 flex items-center justify-center gap-1.5 flex-wrap">
              {page > 1 && (
                <button onClick={() => setPage(page - 1)} className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50">Previous</button>
              )}
              {Array.from({ length: Math.ceil(active.length / 9) }, (_, i) => i + 1).map((p) => (
                <button key={p} onClick={() => setPage(p)} aria-current={p === page ? "page" : undefined} className={`rounded-lg border px-3 py-2 text-sm font-semibold transition-colors ${p === page ? "border-primary bg-primary text-white" : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"}`}>{p}</button>
              ))}
              {page < Math.ceil(active.length / 9) && (
                <button onClick={() => setPage(page + 1)} className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50">Next</button>
              )}
            </div>
          )}
        </section>
        {showExpired && (
          <section>
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center border-b pb-2">
              <Clock className="w-6 h-6 mr-2 text-gray-500" /> Expired
              Opportunities
              <span className="ml-3 text-lg font-extrabold text-gray-500">
                ({expired.length})
              </span>
            </h2>
            {renderOpportunities(expired, false)}
          </section>
        )}
        {!showExpired && (
          <button 
            onClick={() => handleShowExpiredChange(true)}
            className="w-full py-4 text-primary font-semibold hover:underline"
          >
            {loadingExpired ? "Loading..." : "Show Expired Opportunities"}
          </button>
        )}
        <LatestArticlesSection latestArticles={latestArticles} limit={3} />
        </div>
      </div>
      </div>
    </div>
  );
};

export default OpportunitiesPage;
