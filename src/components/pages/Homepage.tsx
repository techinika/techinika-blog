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
import Link from "next/link";
import { generateSlug } from "@/lib/utils";
import { Category } from "@/types/article";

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
  categories?: Category[];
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
  categories = [],
}: HomePageProps) {
  return (
    <div className="bg-white text-gray-900 min-h-screen flex flex-col">
      <script
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${googleAdsenseId}`}
        async
        crossOrigin="anonymous"
      />

      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-4 py-6 sm:flex-row sm:items-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">
            {new Date().toLocaleDateString("en-GB", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
          <p className="text-xs uppercase tracking-widest text-gray-500">
            Rwanda&apos;s technology newsroom
          </p>
        </div>
      </section>

      {categories.length > 0 && (
        <nav
          aria-label="Categories"
          className="border-b border-gray-200 bg-white"
        >
          <div className="no-scrollbar mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-3">
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/categories/${generateSlug(c.name)}`}
                className="whitespace-nowrap rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:border-primary hover:text-primary"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </nav>
      )}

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
