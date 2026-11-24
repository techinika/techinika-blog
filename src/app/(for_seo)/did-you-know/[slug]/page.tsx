import { getDidYouKnowBySlug, getRelatedDidYouKnows, getAllDidYouKnows } from "@/supabase/crud/GET/did-you-know";
import { getLatestArticles } from "@/supabase/crud/GET/article";
import { getSidebarAds } from "@/supabase/crud/GET/banner_ad";
import { baseUrl, serializeJsonLd } from "@/lib/utils";
import { DidYouKnow } from "@/types/article";
import { RelatedDidYouKnow } from "@/supabase/crud/GET/did-you-know";
import { BannerAd } from "@/types/banner_ad";
import SingleFactPage from "@/components/pages/did-you-know/OneDidYouKnowPage";

export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const facts = await getAllDidYouKnows();
    return (facts ?? []).flatMap((fact: any) =>
      typeof fact?.slug === "string" && fact.slug.length > 0
        ? [{ slug: fact.slug }]
        : [],
    );
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const fact = await getDidYouKnowBySlug(slug);

  if (!fact) {
    return {
      title: "Did You Know? | Techinika",
      description: "Interesting tech facts and trivia from Techinika.",
    };
  }

  const title = `${fact.title} | Did You Know`;
  const description =
    fact.summary ||
    "Discover fascinating insights and little-known facts from the world of technology.";

  return {
    title,
    description,
    alternates: {
      canonical: `${baseUrl}/did-you-know/${fact.slug}`,
    },
    openGraph: {
      title,
      description,
      url: `${baseUrl}/did-you-know/${fact.slug}`,
      siteName: "Techinika",
      locale: "en_RW",
      type: "article",
      images: [{ url: `${baseUrl}/techinika.png`, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

async function page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const [currentFact, relatedFacts, latestArticles, sidebarAds] =
    await Promise.all([
      getDidYouKnowBySlug(slug) as Promise<DidYouKnow | null>,
      getRelatedDidYouKnows(slug) as Promise<RelatedDidYouKnow[]>,
      getLatestArticles() as Promise<any[]>,
      getSidebarAds(slug) as Promise<BannerAd[]>,
    ]);

  const fact = currentFact;
  const title = fact ? `${fact.title} | Did You Know` : "Did You Know? | Techinika";
  const description =
    fact?.summary ||
    "Discover fascinating insights and little-known facts from the world of technology.";

  const factUrl = fact ? `${baseUrl}/did-you-know/${fact.slug}` : `${baseUrl}/did-you-know`;

  const articleSchema = fact
    ? {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: title,
        description,
        datePublished: fact.created_at,
        dateModified: fact.created_at,
        inLanguage: "en",
        url: factUrl,
        mainEntityOfPage: factUrl,
        author: {
          "@type": "Organization",
          name: "Techinika",
          url: baseUrl,
        },
        publisher: {
          "@type": "Organization",
          name: "Techinika",
          url: baseUrl,
          logo: {
            "@type": "ImageObject",
            url: `${baseUrl}/techinika.png`,
          },
        },
        image: {
          "@type": "ImageObject",
          url: `${baseUrl}/techinika.png`,
          width: 1200,
          height: 630,
        },
        isPartOf: {
          "@type": "CollectionPage",
          url: `${baseUrl}/did-you-know`,
          name: "Did You Know?",
        },
      }
    : null;

  return (
    <div>
      {articleSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleSchema) }}
        />
      )}
      <SingleFactPage
        currentFact={currentFact}
        relatedFacts={relatedFacts}
        latestArticles={latestArticles}
        sidebarAds={sidebarAds}
      />
    </div>
  );
}

export default page;
