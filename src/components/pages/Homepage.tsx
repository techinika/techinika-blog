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
import Link from "next/link";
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

const jsonSchema = {
  "@context": "[https://schema.org](https://schema.org)",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "[https://techinika.com/#website](https://techinika.com/#website)",
      url: "[https://techinika.com/](https://techinika.com/)",
      name: "Techinika",
      description:
        "Documenting Rwanda's Digital Revolution - Startups, Tech News, and Innovation.",
      publisher: {
        "@id":
          "[https://techinika.com/#organization](https://techinika.com/#organization)",
      },
      potentialAction: [
        {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate:
              "[https://techinika.com/search?q=](https://techinika.com/search?q=){search_term_string}",
          },
          "query-input": "required name=search_term_string",
        },
      ],
      inLanguage: "en-US",
    },
    {
      "@type": ["Organization", "NewsMediaOrganization"],
      "@id":
        "[https://techinika.com/#organization](https://techinika.com/#organization)",
      name: "Techinika",
      url: "[https://techinika.com/](https://techinika.com/)",
      logo: {
        "@type": "ImageObject",
        url: "[https://techinika.com/techinika.png](https://techinika.com/techinika.png)",
        width: "512",
        height: "512",
      },
      sameAs: [
        "[https://twitter.com/techinika](https://twitter.com/techinika)",
        "[https://linkedin.com/company/techinika](https://linkedin.com/company/techinika)",
        "[https://facebook.com/techinika](https://facebook.com/techinika)",
      ],
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "editorial",
        email: "editorial@techinika.com",
      },
    },
    {
      "@type": "WebPage",
      "@id": "[https://techinika.com/#webpage](https://techinika.com/#webpage)",
      url: "[https://techinika.com/](https://techinika.com/)",
      name: "Techinika | Rwanda's Technology News & Startup Showcase",
      isPartOf: {
        "@id":
          "[https://techinika.com/#website](https://techinika.com/#website)",
      },
      about: {
        "@id":
          "[https://techinika.com/#organization](https://techinika.com/#organization)",
      },
      description:
        "The premier platform for Rwandan technology stories, startup features, and digital opportunities.",
      breadcrumb: {
        "@id":
          "[https://techinika.com/#breadcrumb](https://techinika.com/#breadcrumb)",
      },
    },
  ],
};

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
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonSchema) }}
      />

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

        <section>
          <OpportunitySection opportunities={opportunities} />
        </section>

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
