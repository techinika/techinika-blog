import NotFoundPage from "@/app/not-found";
import ArticleCommentsPage from "@/components/pages/articles/ArticleDiscussionPage";
import { defaultTags } from "@/lib/utils";
import { getArticleBySlug } from "@/supabase/crud/GET/article";
import React from "react";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return <NotFoundPage />;
  }

  return {
    title: `Discussions on: ${article.title} | Techinika`,
    description: article?.summary,
    alternates: {
      canonical: `https://techinika.com/${slug}/discussion`,
    },
    keywords: [article?.tags, ...defaultTags],
    openGraph: {
      title: `Discussions on: ${article.title} | Techinika`,
      description: `Explore community comments and insights on the article: ${article?.title}`,
      url: `https://techinika.com/${slug}/discussion`,
      images: [
        {
          url: article?.thumbnail?.url ?? article?.image,
          width: 1200,
          height: 630,
          alt: article?.title,
        },
      ],
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: `${article.title} | Techinika`,
      description: article?.summary,
      images: [article?.thumbnail?.url ?? article?.image],
    },
  };
}

async function page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <div>
      <ArticleCommentsPage slug={slug} />
    </div>
  );
}

export default page;
