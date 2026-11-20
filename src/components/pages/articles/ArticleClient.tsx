"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { Comment, JoinedArticle } from "@/types/article";
import { BannerAd } from "@/types/banner_ad";
import { blocksToHtml } from "@/lib/blocksParser";
import { Separator } from "@/components/ui/separator";
import ArticleSummary from "@/components/parts/ai/ArticleSummary";
import { NextArticleLink } from "@/components/parts/articles/NextArticle";
import SimpleSubscription from "@/components/parts/articles/SimpleSubscription";
import AuthorSection from "@/components/parts/articles/AuthorSection";
import { ArticleInlineAd } from "@/components/parts/ads/ArticleInlineAd";
import { sanitizeHtml } from "@/lib/sanitize";
import ReadingProgress from "@/components/parts/articles/ReadingProgress";
import ArticleHeader from "@/components/parts/articles/ArticleHeader";
import ArticleSidebar from "@/components/parts/articles/ArticleSidebar";
import RelatedArticles from "@/components/parts/articles/RelatedArticles";
import ArticleDiscussionSection from "@/components/parts/articles/ArticleDiscussionSection";

interface ArticleClientProps {
  article: JoinedArticle;
  relatedArticles: JoinedArticle[];
  initialComments?: Comment[];
  slug: string;
}

export default function ArticleClient({
  article,
  relatedArticles,
  initialComments = [],
  slug,
}: ArticleClientProps) {
  const [sidebarAds, setSidebarAds] = useState<BannerAd[]>([]);
  const [commentCount, setCommentCount] = useState<number>(
    initialComments.length,
  );

  React.useEffect(() => {
    setCommentCount(initialComments.length);
  }, [initialComments]);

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

    const escapeHtml = (str: string) =>
      str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

    const safeSlug = encodeURIComponent(randomArticle?.slug || "");
    const safeTitle = escapeHtml(randomArticle?.title || "");

    const readAlsoHtml = `
      <div class="my-8 p-5 rounded-2xl border border-slate-200 bg-slate-50/80 flex items-center justify-between gap-4 group not-prose">
        <div class="min-w-0">
          <span class="text-xs font-semibold text-primary uppercase tracking-[0.14em] mb-1 block">Read Also</span>
          <a href="/${safeSlug}" class="text-base sm:text-lg font-bold text-slate-950 leading-snug hover:text-primary transition-colors break-words no-underline">
            ${safeTitle}
          </a>
        </div>
        <div class="shrink-0 text-primary hidden sm:block">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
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
    <div className="bg-white text-slate-900 min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <ReadingProgress />

      <main className="grow max-w-7xl w-full mx-auto py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
        {/* Story Header First Across All Devices */}
        <ArticleHeader article={article} commentCount={commentCount} />

        {/* Editorial Split: Comfortable Reading Column + Sticky Right Utility Rail */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-12 items-start">
          <article className="lg:col-span-8 min-w-0">
            <ArticleSummary article={article} />
            <ArticleInlineAd articleSlug={slug} />

            <div
              className="prose prose-slate prose-lg max-w-[68ch] article-prose"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(processedContent) }}
            />

            <div className="max-w-[68ch]">
              <Separator className="my-8" />

              <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed bg-slate-50 border border-slate-200/80 rounded-2xl p-5">
                If you enjoyed this story,{" "}
                <Link
                  href="https://whatsapp.com/channel/0029Vb73U7eEKyZ8IRA5Gb1W"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary font-semibold hover:underline"
                >
                  follow us on WhatsApp
                </Link>{" "}
                for daily tech updates. Have a story idea, partnership inquiry, or
                news tip? Write to{" "}
                <Link
                  href="mailto:editorial@techinika.com"
                  className="text-primary font-semibold hover:underline"
                >
                  editorial@techinika.com
                </Link>{" "}
                or visit{" "}
                <Link
                  href="/contact"
                  className="text-primary font-semibold hover:underline"
                >
                  our contact page
                </Link>
                .
              </p>

              <AuthorSection
                author={article.author}
                isActive={article.author?.active !== false}
              />

              <NextArticleLink article={nextArticle} />

              <ArticleDiscussionSection
                articleId={article.id}
                articleTitle={article.title}
                initialComments={initialComments}
                onCountChange={setCommentCount}
              />
            </div>
          </article>

          <ArticleSidebar
            article={article}
            sidebarAds={sidebarAds}
            commentCount={commentCount}
          />
        </div>

        <SimpleSubscription />

        <RelatedArticles relatedArticles={relatedArticles} />
      </main>
    </div>
  );
}
