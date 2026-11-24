import { Metadata } from "next";
import { SolutionsForumPage } from "@/components/pages/forum/SolutionsForumPage";
import { getForumTopics } from "@/supabase/crud/GET/forum";
import { baseUrl } from "@/lib/supabase-constants";
import { serializeJsonLd } from "@/lib/utils";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Solutions Forum – Share Problems & Discover Ideas | Techinika",
  description:
    "What problem do you face every day that needs solving? What solution have you discovered that others should know about? Join the Techinika community to share real-world problems and innovative solutions from Rwanda and beyond.",
  keywords: [
    "solutions forum",
    "community problem solving",
    "tech ideas Rwanda",
    "innovation forum",
    "share your idea",
    "African tech solutions",
    "Techinika community",
    "problem solving forum",
  ],
  robots: {
    index: true,
    follow: true,
    "max-snippet": 160,
    "max-image-preview": "large",
  },
  alternates: {
    canonical: `${baseUrl}/solutions-forum`,
  },
  openGraph: {
    title: "Solutions Forum – Share Problems & Discover Ideas | Techinika",
    description:
      "What problem do you face every day that needs solving? Share real-world problems and innovative solutions with the Techinika community.",
    url: `${baseUrl}/solutions-forum`,
    type: "website",
    siteName: "Techinika",
    locale: "en_RW",
    images: [
      {
        url: `${baseUrl}/techinika.png`,
        width: 1200,
        height: 630,
        alt: "Techinika Solutions Forum",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Solutions Forum – Share Problems & Discover Ideas | Techinika",
    description:
      "What problem do you face every day that needs solving? Share real-world problems and innovative solutions with the Techinika community.",
    images: [`${baseUrl}/techinika.png`],
    creator: "@Techinika",
  },
};

async function getInitialData() {
  const { topics, total } = await getForumTopics(1, 12, undefined);
  return { topics, total };
}

export default async function Page() {
  const { topics, total } = await getInitialData();

  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Solutions Forum",
    description:
      "Community-driven forum for sharing real-world problems and innovative solutions.",
    url: `${baseUrl}/solutions-forum`,
    inLanguage: "en",
    isPartOf: {
      "@type": "WebSite",
      name: "Techinika",
      url: baseUrl,
    },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: topics.map((topic, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${baseUrl}/solutions-forum/${topic.slug || topic.id}`,
        name: topic.title,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
      />
      <SolutionsForumPage initialTopics={topics} initialTotal={total} />
    </>
  );
}
