
import OpportunitiesPage from "@/components/pages/opportunities/OpportunitiesPage";
import { defaultTags } from "@/lib/utils";
import { Metadata } from "next";
import React from "react";
import { getUpcomingOpportunities } from "@/supabase/crud/GET/opportunity";
import { getLatestArticles } from "@/supabase/crud/GET/article";

export const revalidate = 3600;

export const metadata: Metadata = {
  title:
    "Discover Job, Tenders, Grants, and Other Opportunities in Rwanda and Abroad | Techinika",
  description:
    "Discover the latest technology jobs, tenders, grants, and internships in Rwanda and beyond. Explore career and business opportunities in the tech ecosystem through Techinika.",
  keywords: [
    "Tech opportunities in Rwanda",
    "Technology jobs Rwanda",
    "Tenders and grants",
    "Tech internships Rwanda",
    "Startup jobs Rwanda",
    "Techinika opportunities",
    ...defaultTags,
  ],
  alternates: {
    canonical: "https://techinika.com/opportunities",
  },
  openGraph: {
    title:
      "Discover Job, Tenders, Grants, and Other Opportunities in Rwanda and Abroad | Techinika",
    description:
      "Find jobs, tenders, grants, and internships across Rwanda's tech ecosystem. Stay updated with new opportunities every week on Techinika.",
    url: "https://techinika.com/opportunities",
    siteName: "Techinika",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title:
      "Discover Job, Tenders, Grants, and Other Opportunities in Rwanda and Abroad | Techinika",
    description:
      "Explore the latest jobs, tenders, grants, and internships in Rwanda's tech industry.",
  },
};

async function getOpportunitiesData() {
  const [opportunities, latestArticles] = await Promise.all([
    getUpcomingOpportunities(),
    getLatestArticles(),
  ]);

  return {
    opportunities,
    latestArticles: latestArticles ?? [],
  };
}

async function page() {
  const { opportunities, latestArticles } = await getOpportunitiesData();

  return (
    <div>
      <OpportunitiesPage 
        initialOpportunities={opportunities} 
        initialLatestArticles={latestArticles}
        showExpiredInitially={false}
      />
    </div>
  );
}

export default page;
