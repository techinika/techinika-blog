import RateTechnologyPage from "@/components/pages/technologies/RateTechnologyPage";
import { defaultTags } from "@/lib/utils";
import { getTrendingTechnologies } from "@/supabase/crud/GET/technology";
import React from "react";

export const revalidate = 60;

export const metadata = {
  title: "Rate Trending Technologies | Find Top Tech Opinions & Insights",
  description:
    "Explore, rate, and share your opinions on the most influential and trending technologies shaping the future of the industry. From AI frameworks to emerging databases.",
  keywords: [
    "trending technologies",
    "tech ratings",
    "technology reviews",
    "AI",
    "Web3",
    "future tech",
    "programming languages",
    "frameworks",
    ...defaultTags,
  ],
  alternates: {
    canonical: "https://techinika.com/technology",
  },
  openGraph: {
    title: "Rate Trending Technologies | Top Tech Opinions",
    description:
      "Explore, rate, and share your opinions on the most influential and trending technologies shaping the future of the industry.",
    url: "https://techinika.com/technology",
    siteName: "Techinika",
    locale: "en_RW",
    type: "website",
    images: [
      { url: "https://techinika.com/techinika.png", width: 1200, height: 630 },
    ],
  },
};

export default async function Page() {
  const technologies = await getTrendingTechnologies();

  return <RateTechnologyPage initialTechnologies={technologies ?? []} />;
}
