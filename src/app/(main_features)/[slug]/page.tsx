import { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleClient from "@/components/pages/articles/ArticleClient";
import {
  getArticleBySlug,
  getArticles,
  getArticlesByCategory,
} from "@/supabase/crud/GET/article";

export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const articles = await getArticles(10000);
    return (articles ?? []).flatMap((article: any) =>
      typeof article?.slug === "string" && article.slug.length > 0
        ? [{ slug: article.slug }]
        : [],
    );
  } catch {
    return [];
  }
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return { title: "Article Not Found" };
  }

  const keywords = article?.tags 
    ? Array.isArray(article.tags) 
      ? article.tags 
      : article.tags.split(",").map((t: string) => t.trim())
    : [];

  return {
    title: `${article.title} | Techinika`,
    description: article?.summary,
    authors: [{ name: article.author?.name || "Techinika Team" }],
    alternates: {
      canonical: `https://techinika.com/${slug}`,
    },
    keywords: keywords.length > 0 ? keywords : ["Rwanda", "Technology", "Techinika"],
    openGraph: {
      title: `${article.title} | Techinika`,
      description: article?.summary,
      url: `https://techinika.com/${slug}`,
      images: [{ url: article?.thumbnail?.url ?? article?.image ?? "https://techinika.com/techinika.png", width: 1200, height: 630, alt: article.title }],
      type: "article",
      publishedTime: article.published_at ?? article.created_at,
      modifiedTime: article.updated_at ?? article.published_at ?? article.created_at,
      authors: [article.author?.name || "Techinika Team"],
    },
    twitter: {
      card: "summary_large_image",
      title: `${article.title} | Techinika`,
      description: article?.summary,
      images: [article?.thumbnail?.url ?? article?.image ?? "https://techinika.com/techinika.png"],
    },
  };
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  
  const article = await getArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const articleAny = article as any;
  const categoryId = article.category?.id;
  const relatedData = categoryId 
    ? await getArticlesByCategory(categoryId).catch(() => ({ data: null }))
    : { data: null };
  const relatedArticles = ((relatedData?.data ?? []) as any[])
    .filter((a: any) => a.id !== articleAny.id)
    .slice(0, 6);

  return (
    <ArticleClient
      article={article as any}
      relatedArticles={relatedArticles as any}
      slug={slug}
    />
  );
}