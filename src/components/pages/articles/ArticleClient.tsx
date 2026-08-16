"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { JoinedArticle } from "@/types/article";
import { BannerAd } from "@/types/banner_ad";
import { googleAdsenseId } from "@/lib/utils";
import { blocksToHtml } from "@/lib/blocksParser";
import { Separator } from "@/components/ui/separator";
import ArticleSummary from "@/components/parts/ai/ArticleSummary";
import { NextArticleLink } from "@/components/parts/articles/NextArticle";
import JoinConversation from "@/components/parts/articles/JoinConvo";
import SimpleSubscription from "@/components/parts/articles/SimpleSubscription";
import AuthorSection from "@/components/parts/articles/AuthorSection";
import { ArticleInlineAd } from "@/components/parts/ads/ArticleInlineAd";
import { sanitizeHtml } from "@/lib/sanitize";
import ReadingProgress from "@/components/parts/articles/ReadingProgress";
import ArticleHeader from "@/components/parts/articles/ArticleHeader";
import ArticleSidebar from "@/components/parts/articles/ArticleSidebar";
import RelatedArticles from "@/components/parts/articles/RelatedArticles";

interface ArticleClientProps {
  article: JoinedArticle;
  relatedArticles: JoinedArticle[];
  slug: string;
}

export default function ArticleClient({
  article,
  relatedArticles,
  slug,
}: ArticleClientProps) {
  const [sidebarAds, setSidebarAds] = useState<BannerAd[]>([]);

  React.useEffect(() => {
    const loadSidebarAds = async () => {
      const { getSidebarAds } = await import("@/supabase/crud/GET/banner_ad");
      const ads = await getSidebarAds(slug);
      setSidebarAds(ads);
    };
    loadSidebarAds();
  }, [slug]);

  React.useEffect(() => {
    if (!slug) return;
    fetch("/api/articles/views", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug }),
      keepalive: true,
    }).catch(() => {});
  }, [slug]);

  const processedContent = useMemo(() => {
    if (!article) return "";

    const blocksHtml =
      article.blocks && article.blocks.length > 0
        ? blocksToHtml(article.blocks)
        : null;

    const baseContent = article.content || blocksHtml || "";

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

    if (!randomArticle) return baseContent;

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

    if (blocksHtml) {
      return baseContent + readAlsoHtml;
    }

    const content = baseContent;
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

    return baseContent + readAlsoHtml;
  }, [article, relatedArticles]);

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
    datePublished: article.published_at ?? article.created_at,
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
            <ArticleHeader article={article} />
            <ArticleSummary article={article} />
            <ArticleInlineAd articleSlug={slug} />
            <div
              className="prose prose-lg lg:prose-xl max-w-none! p-4 text-gray-700"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(processedContent) }}
            />
            <Separator className="mx-4" />

            <p className="prose prose-sm sm:prose lg:prose-lg xl:prose-xl max-w-none! p-4 italic text-sm text-gray-600">
              If you enjoyed this article,{" "}
              <Link
                href="https://whatsapp.com/channel/0029Vb73U7eEKyZ8IRA5Gb1W"
                target="_blank"
              >
                follow us on WhatsApp
              </Link>{" "}
              for daily tech updates. If you have an idea, need to be featured
              or need to partner, reach out to us at{" "}
              <Link href="mailto:editorial@techinika.com" target="_blank">
                editorial@techinika.com
              </Link>{" "}
              or use <Link href="/contact">our contact page</Link>.
            </p>

            <JoinConversation onJoin={`/${slug}/discussion`} />

            <AuthorSection
              author={article.author}
              isActive={article.author?.active !== false}
            />

            <NextArticleLink article={nextArticle} />
          </article>
        </div>
        <SimpleSubscription />

        <RelatedArticles relatedArticles={relatedArticles} />
      </main>
    </div>
  );
}
