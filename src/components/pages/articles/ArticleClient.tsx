"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { Comment, JoinedArticle } from "@/types/article";
import { BannerAd } from "@/types/banner_ad";
import { blocksToHtml } from "@/lib/blocksParser";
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
import { generateSlug } from "@/lib/utils";
import { AlertTriangle } from "lucide-react";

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

  const [prevInitialComments, setPrevInitialComments] =
    useState<Comment[]>(initialComments);
  if (prevInitialComments !== initialComments) {
    setPrevInitialComments(initialComments);
    setCommentCount(initialComments.length);
  }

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
        <div class="shrink-0 text-primary hidden sm:block font-bold text-lg" aria-hidden="true">
          &rarr;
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
  const articleNotice =
    typeof article.notice === "string" ? article.notice.trim() : "";
  const articleNoticeTitle =
    typeof article.notice_title === "string" && article.notice_title.trim()
      ? article.notice_title.trim()
      : "Editorial Notice";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: article.title,
    image: article?.thumbnail?.url ?? article?.image,
    author: {
      "@type": "Person",
      name: article.author?.name || "Techinika Team",
      url: `https://techinika.com/author/${encodeURIComponent(article.author?.username || "team")}`,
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
              item: `https://techinika.com/categories/${generateSlug(article.category.name)}`,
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
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <ReadingProgress />

      <main className="grow max-w-7xl w-full mx-auto py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
        {/* Story Header First Across All Devices */}
        <ArticleHeader article={article} commentCount={commentCount} />

        {/* Editorial Split: Comfortable Reading Column + Sticky Right Utility Rail */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-12 items-start">
          <article className="lg:col-span-8 min-w-0">
            {articleNotice && (
              <aside
                role="note"
                aria-label={articleNoticeTitle}
                className="mb-7 rounded-2xl border border-amber-300/90 bg-amber-50/90 p-5 sm:p-6 shadow-xs"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-200 text-amber-800 flex items-center justify-center shrink-0 mt-0.5">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-amber-900 mb-1">
                      {articleNoticeTitle}
                    </p>
                    <p className="text-sm sm:text-[15px] text-slate-800 leading-relaxed whitespace-pre-line">
                      {articleNotice}
                    </p>
                  </div>
                </div>
              </aside>
            )}
            <ArticleSummary article={article} />
            <ArticleInlineAd articleSlug={slug} />

            <div
              className="prose prose-slate prose-lg max-w-none w-full article-prose"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(processedContent) }}
            />

            <div className="w-full mt-10">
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
