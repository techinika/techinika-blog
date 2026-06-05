"use client";

import React, { useState, useEffect, useMemo } from "react";
import { notFound } from "next/navigation";

import { JoinedArticle } from "@/types/article";
import { BannerAd } from "@/types/banner_ad";
import Loading from "@/app/loading";
import { googleAdsenseId } from "@/lib/utils";
import {
  getArticleBySlug,
  getArticlesByCategory,
} from "@/supabase/crud/GET/article";
import { updateViewsField } from "@/supabase/crud/UPDATE/article";
import SimpleSubscription from "@/components/parts/articles/SimpleSubscription";
import HorizontalAd from "@/components/parts/ads/HorizontalAd";
import { getSidebarAds } from "@/supabase/crud/GET/banner_ad";
import ReadingProgress from "@/components/parts/articles/ReadingProgress";
import ArticleContent from "@/components/parts/articles/ArticleContent";
import ArticleSidebar from "@/components/parts/articles/ArticleSidebar";
import RelatedArticles from "@/components/parts/articles/RelatedArticles";

interface ArticlePageProps {
  slug: string;
}

export default function ArticlePage({ slug }: ArticlePageProps) {
  const [article, setArticle] = useState<JoinedArticle | null>(null);
  const [relatedArticles, setRelatedArticles] = useState<JoinedArticle[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [sidebarAds, setSidebarAds] = useState<BannerAd[]>([]);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${googleAdsenseId}`;
    script.async = true;
    script.crossOrigin = "anonymous";
    document.body.appendChild(script);

    script.onload = () => {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch (e) {
        console.error("Adsense push failed:", e);
      }
    };
  }, []);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const fetchedArticle = await getArticleBySlug(slug);
        setArticle(fetchedArticle);

        if (fetchedArticle) {
          const all = await getArticlesByCategory(
            fetchedArticle?.category?.id ?? "all",
          );
          setRelatedArticles(all?.data ?? []);

          await updateViewsField(fetchedArticle.slug, fetchedArticle.views);
        }
      } catch (error) {
        console.error("Failed to fetch article data:", error);
        setArticle(null);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [slug]);

  useEffect(() => {
    const loadSidebarAds = async () => {
      const ads = await getSidebarAds(slug);
      setSidebarAds(ads);
    };
    loadSidebarAds();
  }, [slug]);

  const processedContent = useMemo(() => {
    if (!article) return "";

    const hasRelated = relatedArticles && relatedArticles.length > 0;
    const randomIndex = hasRelated
      ? Math.abs(
          Number(
            BigInt(
              article.id
                .replace(/-/g, "")
                .split("")
                .reduce((a, c) => a + c.charCodeAt(0), 0),
            ),
          ) % relatedArticles.length,
        )
      : -1;
    const randomArticle =
      randomIndex >= 0 ? relatedArticles[randomIndex] : null;

    if (!randomArticle) return article.content || "";

    const readAlsoHtml = `
      <div class="my-10 py-6 border-y-2 border-gray-100 flex items-center group cursor-pointer not-prose">
        <div class="bg-primary w-1 h-12 rounded-full mr-6 group-hover:h-16 transition-all duration-300"></div>
        <div>
          <span class="text-[10px] font-black text-primary uppercase tracking-[0.2em] mb-1 block">Read Also</span>
          <a href="/${randomArticle?.slug}" class="text-xl md:text-2xl font-black text-gray-900 leading-tight hover:text-primary transition-colors">
            ${randomArticle?.title}
          </a>
        </div>
        <div class="ml-auto pl-4 opacity-0 group-hover:opacity-100 transition-opacity">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" class="text-primary"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
        </div>
      </div>
    `;

    const content = article.content || "";
    const paragraphs = content.split("</p>");
    const totalParagraphs = paragraphs.length - 1;

    if (totalParagraphs > 2) {
      const middleIndex = Math.floor(totalParagraphs / 2);

      return paragraphs
        .map((p, idx) => {
          if (idx === middleIndex) {
            return p + "</p>" + readAlsoHtml;
          }
          return idx < paragraphs.length - 1 ? p + "</p>" : p;
        })
        .join("");
    }

    return content + readAlsoHtml;
  }, [article, relatedArticles]);

  if (loading) {
    return <Loading />;
  }

  if (!article) {
    return notFound();
  }

  const currentIndex = relatedArticles.findIndex(
    (a) => a.title === article.title,
  );
  const nextArticle = relatedArticles[currentIndex + 1] || null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: article.title,
    image: article?.thumbnail?.url ?? article?.image,
    author: {
      "@type": "Person",
      name: article.author?.name || "Techinika Team",
      url: `https://techinika.com/author/${article.author?.username || "team"}`,
    },
    publisher: {
      "@type": "Organization",
      name: "Techinika",
      logo: {
        "@type": "ImageObject",
        url: "https://techinika.com/techinika.png",
      },
    },
    datePublished: article.created_at,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://techinika.com/${article.slug}`,
    },
    description: article.summary || article.title,
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://techinika.com/",
      },
      ...(article.category?.name
        ? [
            {
              "@type": "ListItem",
              position: 2,
              name: article.category.name,
              item: `https://techinika.com/categories/${article.category.name.toLowerCase()}`,
            },
          ]
        : []),
      {
        "@type": "ListItem",
        position: article.category?.name ? 3 : 2,
        name: article.title,
      },
    ],
  };

  return (
    <div className="bg-white text-gray-900 min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <ReadingProgress />

      <main className="grow max-w-7xl mx-auto py-8 px-4">
        <div className="grid md:grid-cols-4 lg:grid-cols-12 gap-8">
          <ArticleSidebar article={article} sidebarAds={sidebarAds} />

          <article className="md:col-span-3 lg:col-span-9">
            <ArticleContent
              article={article}
              slug={slug}
              processedContent={processedContent}
              nextArticle={nextArticle}
            />
          </article>
        </div>
        <SimpleSubscription />

        <HorizontalAd />

        <RelatedArticles relatedArticles={relatedArticles} />
      </main>
    </div>
  );
}
