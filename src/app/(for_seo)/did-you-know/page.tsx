import DidYouKnowPage from "@/components/pages/did-you-know/DidYouKnowPage";
import { getAllDidYouKnows } from "@/supabase/crud/GET/did-you-know";
import { getLatestArticles } from "@/supabase/crud/GET/article";
import { baseUrl, serializeJsonLd } from "@/lib/utils";
import { Metadata } from "next";
import { DidYouKnow } from "@/types/article";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Did You Know? | Techinika",
  description:
    "Discover fascinating tech facts, historical milestones, and surprising insights from the world of technology.",
  keywords: [
    "Did you know",
    "Tech facts",
    "Technology trivia",
    "Techinika",
    "Interesting facts",
    "African tech innovation",
  ],
  robots: {
    index: true,
    follow: true,
    "max-snippet": 160,
    "max-image-preview": "large",
  },
  alternates: {
    canonical: `${baseUrl}/did-you-know`,
  },
  openGraph: {
    title: "Did You Know? | Techinika",
    description:
      "A curated collection of fascinating tech trivia, historical milestones, and surprising insights.",
    url: `${baseUrl}/did-you-know`,
    siteName: "Techinika",
    locale: "en_RW",
    type: "website",
    images: [{ url: `${baseUrl}/techinika.png`, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Did You Know? | Techinika",
    description:
      "A curated collection of fascinating tech trivia, historical milestones, and surprising insights.",
    images: [`${baseUrl}/techinika.png`],
  },
};

async function getInitialData() {
  const [facts, latestArticles] = await Promise.all([
    getAllDidYouKnows() as Promise<DidYouKnow[] | null>,
    getLatestArticles() as Promise<any[] | null>,
  ]);
  return { facts: facts ?? [], latestArticles: latestArticles ?? [] };
}

async function page() {
  const { facts, latestArticles } = await getInitialData();

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Did You Know? | Techinika",
    description:
      "A curated collection of fascinating tech trivia, historical milestones, and surprising insights from the world of technology.",
    url: `${baseUrl}/did-you-know`,
    inLanguage: "en",
    isPartOf: {
      "@type": "WebSite",
      name: "Techinika",
      url: baseUrl,
    },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: facts.map((fact, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${baseUrl}/did-you-know/${fact.slug}`,
        name: fact.title,
      })),
    },
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(itemListSchema) }}
      />
      <DidYouKnowPage initialFacts={facts} initialLatestArticles={latestArticles} />
    </div>
  );
}

export default page;
