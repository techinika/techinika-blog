import HomePage from "@/components/pages/Homepage";
import { getLatestHomeArticles } from "@/supabase/crud/GET/article";
import {
  getPeopleArticles,
  getStartupArticles,
  getTopViewedArticles,
} from "@/supabase/crud/GET/article-extra";
import { getTrendingTechnologies } from "@/supabase/crud/GET/technology";
import { fetchUpcomingEvents } from "@/supabase/crud/GET/event";
import { getFeaturedStartups } from "@/supabase/crud/GET/company";
import { getDidYouKnow } from "@/supabase/crud/GET/did-you-know";
import { getUpcomingOpportunities } from "@/supabase/crud/GET/opportunity";
import { JoinedArticle } from "@/types/article";

export const dynamic = "force-dynamic";

export default async function Page() {
  const [
    peopleArticles,
    latest,
    startup,
    top,
    trendingTechnologies,
    events,
    startups,
    didYouKnowData,
    opportunities,
  ] = await Promise.all([
    getPeopleArticles(),
    getLatestHomeArticles(),
    getStartupArticles(),
    getTopViewedArticles(),
    getTrendingTechnologies(),
    fetchUpcomingEvents(),
    getFeaturedStartups(),
    getDidYouKnow(),
    getUpcomingOpportunities(),
  ]);

  const articles = (peopleArticles?.data ?? []) as unknown as JoinedArticle[];
  const latestArticles = (latest?.data ?? []) as unknown as JoinedArticle[];
  const startupArticles = (startup?.data ?? []) as unknown as JoinedArticle[];
  const topArticles = (top?.data ?? []) as unknown as JoinedArticle[];
  const featuredStartup =
    startups && startups.length > 0
      ? startups[Math.ceil(Math.random() * startups.length)]
      : null;
  const didYouKnow =
    didYouKnowData && didYouKnowData.length > 0 ? didYouKnowData[0] : null;

  return (
    <HomePage
      articles={articles}
      latestArticles={latestArticles}
      startupArticles={startupArticles}
      topArticles={topArticles}
      trendingTechnologies={trendingTechnologies}
      events={events}
      featuredStartup={featuredStartup}
      didYouKnow={didYouKnow}
      opportunities={opportunities}
    />
  );
}