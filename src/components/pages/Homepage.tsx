import { JoinedArticle } from "@/types/article";
import { TrendingTechnology } from "@/types/technology";
import { EventInterface } from "@/types/event";
import { FeaturedStartup } from "@/types/company";
import { DidYouKnow } from "@/types/article";
import { Opportunity } from "@/types/opportunity";
import { TrendingTech } from "../parts/home/TrendingTech";
import HomepageEvents from "../parts/home/UpcomingEvents";
import { PeopleSection } from "../parts/home/PeopleSection";
import { LatestNewsSection } from "../parts/home/LatestNews";
import StartupSection from "../parts/home/StartupShowcase";
import TopReadSection from "../parts/home/TopReadsSection";
import { FeaturedStartupBlock } from "../parts/home/FeaturedStartup";
import { DidYouKnowCard } from "../parts/did-you-know/DidYouKnow";
import { OpportunitySection } from "../parts/opportunities/OpportunitySection";
import { googleAdsenseId } from "@/lib/utils";
import { HorizontalAd } from "../parts/ads/HorizontalAd";

interface HomePageProps {
  articles: JoinedArticle[];
  latestArticles: JoinedArticle[];
  startupArticles: JoinedArticle[];
  topArticles: JoinedArticle[];
  trendingTechnologies: TrendingTechnology[];
  events: EventInterface[];
  featuredStartup: FeaturedStartup | null;
  didYouKnow: DidYouKnow | null;
  opportunities: Opportunity[];
}

export default function HomePage({
  articles,
  latestArticles,
  startupArticles,
  topArticles,
  trendingTechnologies,
  events,
  featuredStartup,
  didYouKnow,
  opportunities,
}: HomePageProps) {
  return (
    <div className="bg-white text-gray-900 min-h-screen flex flex-col">
      <script
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${googleAdsenseId}`}
        async
        crossOrigin="anonymous"
      />

      <main className="grow">
        <LatestNewsSection articles={latestArticles} />

        <HorizontalAd />

        <section className="bg-gray-100 py-12">
          <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-2 gap-8">
            <FeaturedStartupBlock startup={featuredStartup} />
            <DidYouKnowCard didYouKnow={didYouKnow} />
          </div>
        </section>

        {opportunities.length > 0 && (
          <section>
            <OpportunitySection opportunities={opportunities} />
          </section>
        )}

        <PeopleSection articles={articles} />

        <StartupSection articles={startupArticles} />
        <HorizontalAd />

        <TopReadSection articles={topArticles} />

        <HomepageEvents events={events} />

        <section className="bg-gray-100 py-12">
          <div className="max-w-7xl mx-auto px-4">
            <TrendingTech trendingTechnologies={trendingTechnologies} />
          </div>
        </section>
      </main>
    </div>
  );
}
