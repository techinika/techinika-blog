// app/page.tsx
"use client";

import { useEffect, useState } from "react";
import { TrendingTech } from "../parts/home/TrendingTech";
import { JoinedArticle } from "@/types/article";
import Loading from "@/app/loading";
import { googleAdsenseId } from "@/lib/utils";
import HomepageEvents from "../parts/home/UpcomingEvents";
import {
  getLatestHomeArticles,
  getPeopleArticles,
  getStartupArticles,
  getTopViewedArticles,
} from "@/supabase/crud/GET/article";
import { PeopleSection } from "../parts/home/PeopleSection";
import { LatestNewsSection } from "../parts/home/LatestNews";
import StartupSection from "../parts/home/StartupShowcase";
import TopReadSection from "../parts/home/TopReadsSection";
import { FeaturedStartupBlock } from "../parts/home/FeaturedStartup";
import { DidYouKnowCard } from "../parts/did-you-know/DidYouKnow";
import { OpportunitySection } from "../parts/opportunities/OpportunitySection";

export default function HomePage() {
  const [articles, setArticles] = useState<JoinedArticle[]>([]);
  const [latestArticles, setLatestArticles] = useState<JoinedArticle[]>([]);
  const [startupArticles, setStartupArticles] = useState<JoinedArticle[]>([]);
  const [topArticles, setTopArticles] = useState<JoinedArticle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
    setIsLoading(true);
    const fetchData = async () => {
      try {
        const [peopleArticles, latest, startup, top] = await Promise.all([
          getPeopleArticles(),
          getLatestHomeArticles(),
          getStartupArticles(),
          getTopViewedArticles(),
        ]);
        setArticles(peopleArticles?.data ?? []);
        setLatestArticles(latest?.data ?? []);
        setStartupArticles(startup?.data ?? []);
        setTopArticles(top?.data ?? []);
      } catch (err) {
        console.error("Failed to fetch data:", err);
        setError("Failed to load content.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  if (isLoading) {
    return <Loading />;
  }

  if (error) {
    return <div className="p-8 text-center text-red-500">{error}</div>;
  }

  return (
    <div className="bg-white text-gray-900 min-h-screen flex flex-col">
      <main className="flex-grow">
        <LatestNewsSection articles={latestArticles} />

        <section className="bg-gray-100 py-12">
          <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-2 gap-8">
            <FeaturedStartupBlock />
            <DidYouKnowCard />
          </div>
        </section>

        <section>
          <OpportunitySection />
        </section>

        <PeopleSection articles={articles} />

        <StartupSection articles={startupArticles} />

        <TopReadSection articles={topArticles} />

        <HomepageEvents />

        <section className="bg-gray-100 py-12">
          <div className="max-w-7xl mx-auto px-4">
            <TrendingTech />
          </div>
        </section>
      </main>
    </div>
  );
}
