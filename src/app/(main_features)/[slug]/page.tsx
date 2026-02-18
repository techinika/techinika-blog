import ArticlePage from "@/components/pages/articles/SingleArticle";
import NotFoundPage from "../../not-found";
import { defaultTags } from "@/lib/utils";
import { getArticleBySlug } from "@/supabase/crud/GET/article";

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
    title: `${article.title} | Techinika`,
    description: article?.summary,
    authors: [{ name: article.author?.name || "Techinika Team" }],
    alternates: {
      canonical: `https://techinika.com/${slug}`,
    },
    keywords: [article?.tags, ...defaultTags],
    openGraph: {
      title: `${article.title} | Techinika`,
      description: article?.summary,
      url: `https://techinika.com/${slug}`,
      images: [
        {
          url: article?.image,
          width: 1200,
          height: 630,
          alt: article.title,
        },
      ],
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: `${article.title} | Techinika`,
      description: article?.summary,
      images: [article.image],
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <div>
      <ArticlePage slug={slug} />
    </div>
  );
}
