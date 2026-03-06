import RateTechnologyPage from "@/components/pages/technologies/RateTechnologyPage";
import { defaultTags } from "@/lib/utils";
import React from "react";

export const metadata = {
  title: 'Rate Trending Technologies | Find Top Tech Opinions & Insights',
  description: 'Explore, rate, and share your opinions on the most influential and trending technologies shaping the future of the industry. From AI frameworks to emerging databases.',
  keywords: ['trending technologies', 'tech ratings', 'technology reviews', 'AI', 'Web3', 'future tech', 'programming languages', 'frameworks', ...defaultTags],
  
  openGraph: {
    title: 'Rate Trending Technologies | Top Tech Opinions',
    description: 'Explore, rate, and share your opinions on the most influential and trending technologies shaping the future of the industry.',
    url: 'https://techinika.com/technology',
    siteName: 'Techinika',
    locale: 'en_US',
    type: 'website',
  },
};


function page() {
  return (
    <div>
      <RateTechnologyPage />
    </div>
  );
}

export default page;
