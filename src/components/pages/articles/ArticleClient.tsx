"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { JoinedArticle } from "@/types/article";
import { BannerAd } from "@/types/banner_ad";
import { googleAdsenseId, generateSlug } from "@/lib/utils";
import { blocksToHtml } from "@/lib/blocksParser";
import { Separator } from "@/components/ui/separator";
import ArticleSummary from "@/components/parts/ai/ArticleSummary";
import { NextArticleLink } from "@/components/parts/articles/NextArticle";
import AuthorSection from "@/components/parts/articles/AuthorSection";
import { ArticleInlineAd } from "@/components/parts/ads/ArticleInlineAd";
import { sanitizeHtml } from "@/lib/sanitize";
import ReadingProgress from "@/components/parts/articles/ReadingProgress";
import ArticleHeader from "@/components/parts/articles/ArticleHeader";
import ArticleSidebar from "@/components/parts/articles/ArticleSidebar";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { SidebarAds } from "@/components/parts/ads/SidebarAds";
import ArticleComments from "@/components/parts/articles/ArticleComments";
import ArticleShareButtons from "@/components/parts/articles/ArticleShareButtons";
import SidebarSubscribe from "@/components/parts/articles/SidebarSubscribe";
import { Sparkles } from "lucide-react";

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

      <div className="lg:hidden">
        <ArticleShareButtons title={article.title} />
      </div>

      <main className="grow mx-auto w-full max-w-[1400px] px-0 py-6 sm:px-4 sm:py-8">
        <header className="mb-6 px-4 sm:px-0">
          <Breadcrumb
            crumbs={[
              ...(article.category?.name
                ? [
                    {
                      label: article.category.name,
                      href: `/categories/${generateSlug(article.category.name)}`,
                    },
                  ]
                : []),
              { label: article.title },
            ]}
          />
        </header>

        <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)_300px]">
          <aside className="hidden lg:block" aria-label="Article navigation">
            <ArticleSidebar article={article} />
          </aside>

          <article className="min-w-0 border-y border-gray-200 bg-white px-4 py-6 sm:rounded-xl sm:border sm:px-8">
            <ArticleHeader article={article} />
            <ArticleSummary article={article} />
            <ArticleInlineAd articleSlug={slug} />
            <div
              className="article-body max-w-none!"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(processedContent) }}
            />
            <Separator />

            <p className="italic text-sm text-gray-600">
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

            <ArticleComments slug={slug} />

            <AuthorSection
              author={article.author}
              isActive={article.author?.active !== false}
            />

            <NextArticleLink article={nextArticle} />
          </article>

          <aside className="hidden lg:block" aria-label="Article sidebar">
            <div className="sticky top-20 space-y-5 pb-8">
              {relatedArticles.length > 0 && (
                <section className="rounded-xl border border-gray-200 bg-white p-4">
                  <h2 className="text-sm font-bold uppercase tracking-wide text-gray-900">
                    Related posts
                  </h2>
                  <ol className="mt-2">
                    {relatedArticles.slice(0, 6).map((a, i) => (
                      <li
                        key={a.slug}
                        className="flex gap-3 border-b border-gray-100 py-2.5 last:border-0"
                      >
                        <span className="mt-0.5 w-6 shrink-0 text-center text-sm font-extrabold text-gray-400">
                          {i + 1}
                        </span>
                        <div className="min-w-0">
                          <Link
                            href={`/${a.slug}`}
                            className="line-clamp-2 text-sm font-medium leading-snug text-gray-700 transition-colors hover:text-primary hover:underline"
                          >
                            {a.title}
                          </Link>
                          {a.category?.name && (
                            <span className="mt-1 block text-xs text-gray-400">
                              {a.category.name}
                            </span>
                          )}
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>
              )}
              <SidebarSubscribe />
              <SidebarAds ads={sidebarAds} />
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
