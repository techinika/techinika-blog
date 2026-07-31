
import OpportunitiesPage from "@/components/pages/opportunities/OpportunitiesPage";
import { baseUrl, defaultTags } from "@/lib/utils";
import { Metadata } from "next";
import React from "react";
import { getUpcomingOpportunities } from "@/supabase/crud/GET/opportunity";
import { getLatestArticles } from "@/supabase/crud/GET/article";

export const metadata: Metadata = {
  title: "Tech Jobs, Tenders, Grants & Internships in Rwanda | Techinika",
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
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: `${baseUrl}/opportunities`,
  },
  openGraph: {
    title: "Tech Jobs, Tenders, Grants & Internships in Rwanda | Techinika",
    description:
      "Find jobs, tenders, grants, and internships across Rwanda's tech ecosystem. Stay updated with new opportunities every week on Techinika.",
    url: `${baseUrl}/opportunities`,
    siteName: "Techinika",
    locale: "en_RW",
    type: "website",
    images: [{ url: `${baseUrl}/techinika.png`, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tech Jobs, Tenders, Grants & Internships in Rwanda | Techinika",
    description:
      "Explore the latest jobs, tenders, grants, and internships in Rwanda's tech industry.",
    images: [`${baseUrl}/techinika.png`],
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

export const revalidate = 3600;
