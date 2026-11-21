"use client";

import Loading from "@/app/loading";
import NotFoundPage from "@/app/not-found";
import { getOneOpportunity } from "@/supabase/crud/GET/opportunity";
import { updateOpportunityViewsField } from "@/supabase/crud/UPDATE/opportunity";
import { FeaturedStartup } from "@/types/company";
import { Opportunity } from "@/types/opportunity";
import React, { useEffect, useState } from "react";
import { getLatestArticles } from "@/supabase/crud/GET/article";
import LatestArticlesSection from "@/components/parts/articles/LatestArticlesSection";
import { OpportunityDetails } from "@/components/parts/opportunities/OpportunityDetails";
import { OpportunitySidebar } from "@/components/parts/opportunities/OpportunitySidebar";
import { parseSafeDate } from "@/lib/utils";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface OpportunityPageProps {
  oppo: string;
  initialOpportunity?: Opportunity | null;
  initialLatestArticles?: any[];
}

const OpportunityDetailPage = ({
  oppo,
  initialOpportunity,
  initialLatestArticles = [],
}: OpportunityPageProps) => {
  const [opportunity, setOpportunity] = useState<Opportunity | null>(
    initialOpportunity ?? null,
  );
  const [company, setCompany] = useState<FeaturedStartup | null>(
    initialOpportunity?.company ?? null,
  );
  const [loading, setLoading] = useState(initialOpportunity === undefined);
  const [latestArticles, setLatestArticles] = useState<any[]>(
    initialLatestArticles,
  );
  const [referenceTime] = useState(() => Date.now());

  const parsedExpiry = parseSafeDate(opportunity?.expires_at);
  const daysLeft = parsedExpiry
    ? Math.ceil((parsedExpiry.getTime() - referenceTime) / 86400000)
    : null;
  const isExpired = parsedExpiry ? parsedExpiry.getTime() < referenceTime : false;

  useEffect(() => {
    const recordView = async (data: Opportunity) => {
      try {
        const key = `opp_viewed_${data.id}`;
        const viewed = window.sessionStorage.getItem(key);
        if (!viewed) {
          await updateOpportunityViewsField(data.slug, data.views);
          window.sessionStorage.setItem(key, "1");
        }
      } catch {
        // Ignore storage errors in restricted environments
      }
    };

    if (initialOpportunity) {
      recordView(initialOpportunity);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      try {
        const [data, latest] = await Promise.all([
          getOneOpportunity(oppo),
          getLatestArticles(),
        ]);
        setLatestArticles(latest ?? []);
        setOpportunity(data);
        setCompany(data?.company ?? null);

        if (data) {
          await recordView(data);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [oppo, initialOpportunity]);

  if (loading) return <Loading />;

  if (!opportunity) return <NotFoundPage />;

  return (
    <div className="min-h-screen bg-slate-50/60 py-8 sm:py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <Link
          href="/opportunities"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-600 hover:text-primary transition-colors mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Opportunities
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            <OpportunityDetails
              opportunity={opportunity}
              isExpired={isExpired}
              daysLeft={daysLeft}
            />
          </div>

          <aside className="lg:col-span-4 lg:sticky lg:top-8 space-y-6">
            <OpportunitySidebar
              opportunity={opportunity}
              company={company}
              oppo={oppo}
              isExpired={isExpired}
            />
          </aside>
        </div>

        <LatestArticlesSection latestArticles={latestArticles} limit={3} />
      </div>
    </div>
  );
};

export default OpportunityDetailPage;
