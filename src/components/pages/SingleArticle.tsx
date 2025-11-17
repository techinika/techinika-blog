"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Facebook, Linkedin, Twitter, CalendarDays, User } from "lucide-react";

import { SubscriptionCTA } from "../parts/SubscriptionCTA";
import { NextArticleLink } from "../parts/NextArticle";
import { ArticleCard } from "../parts/ArticleCard";
import { Button } from "../ui/button";

import { JoinedArticle, TableOfContentsItem } from "@/types/article";
import Loading from "@/app/loading";
import { Separator } from "../ui/separator";
import { formatDistanceToNow } from "date-fns";
import { googleAdsenseId } from "@/lib/utils";
import { AIArticleSummary } from "@/lib/AIGenerate";
import ArticleSummary from "../parts/ArticleSummary";
import { getArticleBySlug, getArticlesByCategory } from "@/supabase/crud/GET/article";
import { updateViewsField } from "@/supabase/crud/UPDATE/article";

interface ArticlePageProps {
  slug: string;
}

export default function ArticlePage({ slug }: ArticlePageProps) {
  const [article, setArticle] = useState<JoinedArticle | null>(null);
  const [relatedArticles, setRelatedArticles] = useState<JoinedArticle[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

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
            fetchedArticle?.category?.id ?? "all"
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
          shareUrl
        )}&text=${encodeURIComponent(shareTitle)}`;
        break;
      case "facebook":
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
          shareUrl
        )}`;
        break;
      case "linkedin":
        url = `https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(
          shareUrl
        )}&title=${encodeURIComponent(shareTitle)}`;
        break;
    }

    if (url) {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  const currentIndex = relatedArticles.findIndex(
    (a) => a.title === article.title
  );
  const nextArticle = relatedArticles[currentIndex + 1] || null;

  return (
    <div className="bg-white text-gray-900 min-h-screen flex flex-col">
      <main className="flex-grow max-w-7xl mx-auto py-8 px-4">
        <div className="grid md:grid-cols-4 lg:grid-cols-5 gap-8">
          <aside className="md:col-span-1 lg:col-span-1 hidden md:block">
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
                        )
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
              <div className="pt-4 border-t">
                <span className="text-sm text-gray-500 block mb-2">
                  Follow our WhatsApp Channel
                </span>

                <Link
                  href="https://whatsapp.com/channel/0029Vb73U7eEKyZ8IRA5Gb1W"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-3 text-sm text-green-600 font-bold border-2 rounded border-green-600 p-2"
                >
                  <img
                    src="/channel.jpeg"
                    width={24}
                    alt="WhatsApp Channel"
                    className=" rounded"
                  />
                  <span>Techinika Updates</span>
                </Link>
              </div>
            </div>
          </aside>

          <article className="md:col-span-3 lg:col-span-4">
            <h1 className="md:text-5xl font-bold mb-4 prose">
              {article.title}
            </h1>
            <div className="text-sm text-gray-500 mb-6 flex items-center">
              <User className="h-4 w-4 mr-2" />
              <span>
                By{" "}
                {article?.author ? (
                  <Link href={`/author/${article?.author?.username}`}>
                    {article?.author?.name}
                  </Link>
                ) : (
                  "Techinika Team"
                )}
              </span>
              <span className="mx-2">•</span>
              <CalendarDays className="h-4 w-4 mr-2" />
              <span>
                {formatDistanceToNow(new Date(article?.created_at), {
                  addSuffix: true,
                })}
              </span>
              <span className="mx-2">•</span>
              <span>{article.read_time} minutes read</span>
            </div>

            {article.image && (
              <div className="relative aspect-video mb-8 rounded-lg overflow-hidden">
                <Image
                  src={article.image ?? "/image.png"}
                  alt={article.title}
                  fill
                  className="object-cover"
                />
              </div>
            )}
            <ArticleSummary article={article} />
            <div
              className="prose prose-sm sm:prose lg:prose-lg xl:prose-xl !max-w-none p-4 text-gray-700"
              dangerouslySetInnerHTML={{ __html: article.content }}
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

            <Link
              href={`/${slug}/discussion`}
              className="w-full m-4 p-3 justify-center text-center bg-primary rounded text-white font-semibold hover:scale-110"
            >
              Join the Conversation
            </Link>

            <NextArticleLink article={nextArticle} />

            <SubscriptionCTA />
          </article>
        </div>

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
