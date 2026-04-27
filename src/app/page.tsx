import HomePage from "@/components/pages/Homepage";
import {
  getLatestHomeArticles,
  getPeopleArticles,
  getStartupArticles,
  getTopViewedArticles,
} from "@/supabase/crud/GET/article";
import { JoinedArticle } from "@/types/article";

async function getHomePageData() {
  const [peopleArticles, latest, startup, top] = await Promise.all([
    getPeopleArticles(),
    getLatestHomeArticles(),
    getStartupArticles(),
    getTopViewedArticles(),
  ]);

  return {
    articles: (peopleArticles?.data ?? []) as unknown as JoinedArticle[],
    latestArticles: (latest?.data ?? []) as unknown as JoinedArticle[],
    startupArticles: (startup?.data ?? []) as unknown as JoinedArticle[],
    topArticles: (top?.data ?? []) as unknown as JoinedArticle[],
  };
}

export const dynamic = "force-dynamic";

export default async function Page() {
  const { articles, latestArticles, startupArticles, topArticles } =
    await getHomePageData();

  return (
    <HomePage
      articles={articles}
      latestArticles={latestArticles}
      startupArticles={startupArticles}
      topArticles={topArticles}
    />
  );
}