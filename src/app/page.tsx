import type { Metadata } from "next";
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
import { baseUrl, serializeJsonLd } from "@/lib/utils";

export const revalidate = 300;

function pickRandomItem<T>(items: T[] | null | undefined): T | null {
  if (!items || items.length === 0) return null;
  return items[Math.floor(Math.random() * items.length)];
}

export const metadata: Metadata = {
  title:
    "Techinika | Rwanda's Technology News, Startup Showcase & Digital Innovation",
  description:
    "Documenting Rwanda's Digital Revolution — startups, tech news, innovation, events, and career opportunities in Rwanda's growing tech ecosystem.",
  keywords: [
    "Rwanda tech",
    "technology news Rwanda",
    "Rwandan startups",
    "digital innovation Africa",
    "Kigali tech events",
    "Techinika",
  ],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Techinika | Rwanda's Technology News & Startup Showcase",
    description:
      "Documenting Rwanda's Digital Revolution — startups, tech news, innovation, events, and career opportunities.",
    url: baseUrl,
    siteName: "Techinika",
    locale: "en_RW",
    type: "website",
    images: [{ url: `${baseUrl}/techinika.png`, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Techinika | Rwanda's Technology News & Startup Showcase",
    description:
      "Documenting Rwanda's Digital Revolution — startups, tech news, innovation, events, and career opportunities.",
    images: [`${baseUrl}/techinika.png`],
  },
  alternates: {
    canonical: baseUrl,
  },
};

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
  const activeStartups = (startups ?? []).filter((s) => s.is_active !== false);
  const featuredStartup = pickRandomItem(
    activeStartups.length > 0 ? activeStartups : startups,
  );
  const didYouKnow =
    didYouKnowData && didYouKnowData.length > 0 ? didYouKnowData[0] : null;

  const jsonSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        url: baseUrl,
        name: "Techinika",
        description:
          "Documenting Rwanda's Digital Revolution — Startups, Tech News, and Innovation.",
        publisher: { "@id": `${baseUrl}/#organization` },
        potentialAction: [
          {
            "@type": "SearchAction",
            target: {
              "@type": "EntryPoint",
              urlTemplate: `${baseUrl}/search?q={search_term_string}`,
            },
            "query-input": "required name=search_term_string",
          },
        ],
        inLanguage: "en-US",
      },
      {
        "@type": ["Organization", "NewsMediaOrganization"],
        "@id": `${baseUrl}/#organization`,
        name: "Techinika",
        url: baseUrl,
        logo: {
          "@type": "ImageObject",
          url: `${baseUrl}/techinika.png`,
          width: "512",
          height: "512",
        },
        sameAs: [
          "https://twitter.com/techinika",
          "https://linkedin.com/company/techinika",
          "https://facebook.com/techinika",
        ],
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "editorial",
          email: "editorial@techinika.com",
        },
      },
      {
        "@type": "WebPage",
        "@id": `${baseUrl}/#webpage`,
        url: baseUrl,
        name: "Techinika | Rwanda's Technology News & Startup Showcase",
        isPartOf: { "@id": `${baseUrl}/#website` },
        about: { "@id": `${baseUrl}/#organization` },
        description:
          "The premier platform for Rwandan technology stories, startup features, and digital opportunities.",
        breadcrumb: { "@id": `${baseUrl}/#breadcrumb` },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonSchema) }}
      />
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
    </>
  );
}
