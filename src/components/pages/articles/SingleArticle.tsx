"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Facebook, Linkedin, Twitter, CalendarDays, User } from "lucide-react";

import { JoinedArticle, TableOfContentsItem } from "@/types/article";
import { BannerAd } from "@/types/banner_ad";
import Loading from "@/app/loading";
import { formatDistanceToNow } from "date-fns";
import { googleAdsenseId } from "@/lib/utils";
import {
  getArticleBySlug,
  getArticlesByCategory,
} from "@/supabase/crud/GET/article";
import { updateViewsField } from "@/supabase/crud/UPDATE/article";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import ArticleSummary from "@/components/parts/ai/ArticleSummary";
import WhatsAppChannel from "@/components/parts/miscelaneous/WhatsAppChannel";
import { NextArticleLink } from "@/components/parts/articles/NextArticle";
import { ArticleCard } from "@/components/parts/articles/ArticleCard";
import JoinConversation from "@/components/parts/articles/JoinConvo";
import SimpleSubscription from "@/components/parts/articles/SimpleSubscription";
import AuthorSection from "@/components/parts/articles/AuthorSection";
import { AuthorList } from "@/lib/AuthorFormatter";
import { ArticleInlineAd } from "@/components/parts/ads/ArticleInlineAd";
import { SidebarAds } from "@/components/parts/ads/SidebarAds";
import { getSidebarAds } from "@/supabase/crud/GET/banner_ad";
import HorizontalAd from "@/components/parts/ads/HorizontalAd";

function getReadTimeNumber(readTime: string | null | undefined): string {
  if (!readTime) return "";
  const match = readTime.match(/\d+/);
  return match ? match[0] : readTime;
}

interface ArticlePageProps {
  slug: string;
}

export default function ArticlePage({ slug }: ArticlePageProps) {
  const [article, setArticle] = useState<JoinedArticle | null>(null);
  const [relatedArticles, setRelatedArticles] = useState<JoinedArticle[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [readingProgress, setReadingProgress] = useState(0);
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
    const updateScrollProgress = () => {
      const currentProgress = window.scrollY;
      const scrollHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (scrollHeight > 0) {
        setReadingProgress(
          Number((currentProgress / scrollHeight).toFixed(2)) * 100,
        );
      }
    };
    window.addEventListener("scroll", updateScrollProgress);
    return () => window.removeEventListener("scroll", updateScrollProgress);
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
              article?.id
                .replace(/-/g, "")
                .split("")
                .reduce((a, c) => a + c.charCodeAt(0), 0),
            ),
          ) % relatedArticles.length,
        )
      : -1;
    const randomArticle =
      randomIndex >= 0 ? relatedArticles[randomIndex] : null;

    if (!randomArticle) return article.content;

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

    const paragraphs = article?.content.split("</p>");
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

    return randomArticle?.content + readAlsoHtml;
  }, [article, relatedArticles]);

  if (loading) {
    return <Loading />;
  }

  if (!article) {
    return notFound();
  }
  const handleShare = (platform: "twitter" | "facebook" | "linkedin") => {
    const shareUrl = window.location.href;
    const shareTitle = article.title;

    let url = "";
    switch (platform) {
      case "twitter":
        url = `https://twitter.com/intent/tweet?url=${encodeURIComponent(
          shareUrl,
        )}&text=${encodeURIComponent(shareTitle)}`;
        break;
      case "facebook":
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
          shareUrl,
        )}`;
        break;
      case "linkedin":
        url = `https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(
          shareUrl,
        )}&title=${encodeURIComponent(shareTitle)}`;
        break;
    }

    if (url) {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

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

      <div
        className="fixed top-0 left-0 h-1.5 bg-primary z-50 transition-all duration-75 rounded-r-full"
        style={{ width: `${readingProgress}%` }}
      />

      <main className="grow max-w-7xl mx-auto py-8 px-4">
        <div className="grid md:grid-cols-4 lg:grid-cols-12 gap-8">
          <aside className="md:col-span-1 lg:col-span-3 hidden md:block">
            <div className="sticky top-20 space-y-8">
              {article.table_of_contents &&
                article.table_of_contents.length > 0 && (
                  <nav className="space-y-2 text-sm">
                    <h4 className="font-bold text-gray-800 mb-2 prose">
                      On this page
                    </h4>
                    <ul className="space-y-1 prose !max-w-none">
                      {article.table_of_contents.map(
                        (item: TableOfContentsItem) => (
                          <li key={item.slug}>
                            <Link
                              href={`#${item.slug}`}
                              className={`block hover:text-primary transition-colors ${
                                item.level === 3
                                  ? "ml-4 text-gray-600"
                                  : "font-semibold text-gray-800"
                              }`}
                            >
                              {item.title}
                            </Link>
                          </li>
                        ),
                      )}
                    </ul>
                  </nav>
                )}
              <div className="pt-4 border-t">
                <span className="text-sm text-gray-500 block mb-2">
                  Share this article
                </span>
                <div className="flex space-x-2">
                  <Button
                    className="p-2 border rounded"
                    onClick={() => handleShare("twitter")}
                  >
                    <Twitter className="h-4 w-4" />
                  </Button>
                  <Button
                    className="p-2 border rounded"
                    onClick={() => handleShare("facebook")}
                  >
                    <Facebook className="h-4 w-4" />
                  </Button>
                  <Button
                    className="p-2 border rounded hover:text-gray-900"
                    onClick={() => handleShare("linkedin")}
                  >
                    <Linkedin className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <WhatsAppChannel />
              <SidebarAds ads={sidebarAds} />
            </div>
          </aside>

          <article className="md:col-span-3 lg:col-span-9">
            {article.sponsored && (
              <span className="inline-block bg-yellow-100 text-yellow-800 text-sm font-semibold px-3 py-1 rounded mb-4">
                Sponsored
              </span>
            )}
            <h1 className="md:text-5xl font-bold mb-4 prose">
              {article.title}
            </h1>
            <div className="text-sm text-gray-500 mb-6 flex items-center flex-wrap">
              <User className="h-4 w-4 mr-2" />
              <span>
                By{" "}
                {article?.author ? (
                  <AuthorList
                    mainAuthor={article?.author ?? undefined}
                    contributors={article?.contributors ?? []}
                  />
                ) : (
                  "Techinika Team"
                )}
              </span>
              <span className="mx-2">•</span>
              <CalendarDays className="h-4 w-4 mr-2" />
              <span>
                {formatDistanceToNow(
                  new Date(article?.published_at ?? article?.created_at),
                  {
                    addSuffix: true,
                  },
                )}
              </span>
              <span className="mx-2">•</span>
              <span>{getReadTimeNumber(article.read_time)} min read</span>
            </div>

            {article?.thumbnail?.url && (
              <div className="relative aspect-video mb-8 rounded-lg overflow-hidden">
                <Image
                  src={article.thumbnail?.url || article?.image}
                  alt={article.title}
                  fill
                  className="object-cover"
                />
              </div>
            )}
            <ArticleSummary article={article} />
            <ArticleInlineAd articleSlug={slug} />
            <div
              className="prose prose-sm sm:prose lg:prose-lg xl:prose-xl !max-w-none p-4 text-gray-700"
              dangerouslySetInnerHTML={{ __html: processedContent }}
            />
            <Separator className="mx-4" />

            <p className="prose prose-sm sm:prose lg:prose-lg xl:prose-xl !max-w-none p-4 italic text-sm text-gray-600">
              If you enjoyed this article,{" "}
              <Link
                href="https://whatsapp.com/channel/0029Vb73U7eEKyZ8IRA5Gb1W"
                target="_blank"
              >
                follow us on WhatsApp
              </Link>{" "}
              for daily tech updates, if you have an idea, need to be featured
              or need to partner, reach out to us at{" "}
              <Link href="mailto:editorial@techinika.com" target="_blank">
                editorial@techinika.com
              </Link>{" "}
              or use <Link href="/contact">our contact page</Link>.
            </p>

             <JoinConversation
               onJoin={`/${slug}/discussion`}
             />

            <AuthorSection 
              author={article.author} 
              isActive={article.author?.active !== false}
            />

            <NextArticleLink article={nextArticle} />
          </article>
        </div>
        <SimpleSubscription />

        <HorizontalAd />

        {relatedArticles && relatedArticles.length > 0 && (
          <section className="mt-12 py-8 border-t">
            <h2 className="text-2xl font-bold mb-6">Similar Articles</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedArticles.slice(0, 3).map((relatedArticle) => (
                <ArticleCard
                  key={relatedArticle.slug}
                  article={relatedArticle}
                />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
