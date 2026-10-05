"use client";

import Loading from "@/app/loading";
import { googleAdsenseId } from "@/lib/utils";
import { getOneOpportunity } from "@/supabase/crud/GET/opportunity";
import { updateOpportunityViewsField } from "@/supabase/crud/UPDATE/opportunity";
import { FeaturedStartup } from "@/types/company";
import { Opportunity } from "@/types/opportunity";
import React, { useEffect, useState } from "react";
import { getLatestArticles } from "@/supabase/crud/GET/article";
import LatestArticlesSection from "@/components/parts/articles/LatestArticlesSection";
import { OpportunityDetails } from "@/components/parts/opportunities/OpportunityDetails";
import { OpportunitySidebar } from "@/components/parts/opportunities/OpportunitySidebar";
import { Breadcrumb } from "@/components/ui/breadcrumb";

interface OpportunityPageProps {
  oppo: string;
}

const OpportunityDetailPage = ({ oppo }: OpportunityPageProps) => {
  const [opportunity, setOpportunity] = useState<Opportunity | null>(null);
  const [company, setCompany] = useState<FeaturedStartup | null>(null);
  const [loading, setLoading] = useState(true);
  const [latestArticles, setLatestArticles] = useState<any[]>([]);

  const daysLeft = Math.floor(
    (new Date(opportunity?.expires_at ?? new Date()).getTime() - Date.now()) /
      86400000,
  );
  const isExpired = daysLeft < 0;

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
      <div className="max-w-7xl mx-auto mb-6">
        <Breadcrumb
          crumbs={[
            { label: "Opportunities", href: "/opportunities" },
            ...(opportunity?.type
              ? [
                  {
                    label: opportunity.type,
                    href: `/opportunities?type=${opportunity.type.toLowerCase()}`,
                  },
                ]
              : []),
            { label: opportunity?.title ?? "" },
          ]}
        />
      </div>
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

      {!isExpired && (
        <div className="fixed bottom-0 inset-x-0 z-40 border-t border-gray-200 bg-white p-3 lg:hidden">
          <a
            href={
              opportunity?.application_link === "apply"
                ? `/opportunities/${oppo}/apply`
                : (opportunity?.application_link ?? "#")
            }
            target={opportunity?.application_link === "apply" ? undefined : "_blank"}
            className="block w-full rounded-xl bg-primary py-3 text-center text-base font-bold text-white"
          >
            Apply Now
          </a>
        </div>
      )}
    </div>
  );
};

export default OpportunityDetailPage;
