import CompaniesShowcasePage from "@/components/pages/companies/CompaniesPage";
import { defaultTags } from "@/lib/utils";
import { getFeaturedStartups } from "@/supabase/crud/GET/company";
import React from "react";

export const revalidate = 60;

export const metadata = {
  title: "Explore Startups & Companies in the Ecosystem | Techinika",
  description:
    "Discover innovative startups and growing companies shaping Rwanda’s tech ecosystem. Browse profiles, ratings, and insights about local and regional businesses making an impact.",
  keywords: [
    "Rwanda startups",
    "Rwanda companies",
    "Tech ecosystem Rwanda",
    "Startup directory",
    "Business listing Rwanda",
    "Featured startups",
    "Innovation in Rwanda",
    "African startups",
    ...defaultTags,
  ],
  alternates: {
    canonical: "https://techinika.com/companies",
  },
  openGraph: {
    title: "Explore Startups & Companies in the Ecosystem | Techinika",
    description:
      "Browse the most innovative startups and companies in Rwanda’s growing tech ecosystem. Learn about their products, teams, and impact.",
    url: "https://techinika.com/companies",
    siteName: "Techinika",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "https://assets.techinika.com/techinika.png",
        width: 1200,
        height: 630,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Explore Startups & Companies in the Ecosystem | Techinika",
    description:
      "Discover startups and businesses driving Rwanda’s tech and innovation ecosystem.",
  },
};

export default async function Page() {
  const companies = await getFeaturedStartups();

  return <CompaniesShowcasePage initialCompanies={companies ?? []} />;
}
