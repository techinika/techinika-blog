"use client";

import Loading from "@/app/loading";
import { getOneOpportunity } from "@/supabase/crud/GET/opportunity";
import { updateOpportunityViewsField } from "@/supabase/crud/UPDATE/opportunity";
import { FeaturedStartup } from "@/types/company";
import { Opportunity } from "@/types/opportunity";
import React, { useEffect, useState } from "react";
import { getLatestArticles } from "@/supabase/crud/GET/article";
import LatestArticlesSection from "@/components/parts/articles/LatestArticlesSection";
import { OpportunityDetails } from "@/components/parts/opportunities/OpportunityDetails";
import { OpportunitySidebar } from "@/components/parts/opportunities/OpportunitySidebar";

interface OpportunityPageProps {
  oppo: string;
}

const OpportunityDetailPage = ({ oppo }: OpportunityPageProps) => {
  const [opportunity, setOpportunity] = useState<Opportunity | null>(null);
  const [company, setCompany] = useState<FeaturedStartup | null>(null);
  const [loading, setLoading] = useState(true);
  const [latestArticles, setLatestArticles] = useState<any[]>([]);
  const [referenceTime] = useState(() => Date.now());

  const daysLeft = Math.floor(
    (new Date(opportunity?.expires_at ?? referenceTime).getTime() - referenceTime) /
      86400000,
  );
  const isExpired = daysLeft < 0;

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await getOneOpportunity(oppo);
        const latest = await getLatestArticles();
        setLatestArticles(latest ?? []);

        setOpportunity(data);
        setCompany(data?.company ?? null);
        if (data) {
          const viewed = sessionStorage.getItem(`opp_viewed_${data.id}`);
          if (!viewed) {
            await updateOpportunityViewsField(data.slug, data.views);
            sessionStorage.setItem(`opp_viewed_${data.id}`, "1");
          }
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [oppo]);

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          <OpportunityDetails
            opportunity={opportunity}
            isExpired={isExpired}
            daysLeft={daysLeft}
          />
        </div>

        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-8 space-y-6">
            <OpportunitySidebar
              opportunity={opportunity}
              company={company}
              oppo={oppo}
              isExpired={isExpired}
            />
          </div>
        </div>
      </div>
      <LatestArticlesSection latestArticles={latestArticles} limit={3} />
    </div>
  );
};

export default OpportunityDetailPage;
