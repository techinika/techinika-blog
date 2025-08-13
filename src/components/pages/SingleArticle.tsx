// This is the updated render function for your ArticlePage component.

import NotFoundPage from "@/app/not-found";
import { allArticles, dummyArticle } from "@/content/articles";
import { SubscriptionCTA } from "../parts/SubscriptionCTA";
import { NextArticleLink } from "../parts/NextArticle";
import Image from "next/image";
import { Facebook, Linkedin, Twitter } from "lucide-react";
import { Button } from "../ui/button";
import Link from "next/link";

export default function ArticlePage() {
  if (!dummyArticle) return <NotFoundPage />;

  const relatedArticles =
    dummyArticle &&
    allArticles.filter(
      (a) =>
        a.category === dummyArticle.category && a.title !== dummyArticle.title
    );

  const currentIndex =
    dummyArticle &&
    allArticles.findIndex((a) => a.title === dummyArticle.title);
  const nextArticle = allArticles[currentIndex + 1] || null;

  return (
    <div className="bg-white text-gray-900 min-h-screen flex flex-col">
      <main className="flex-grow container mx-auto py-8 px-4">
        <div className="grid md:grid-cols-4 lg:grid-cols-5 gap-8">
          {/* Left Sidebar */}
          <aside className="md:col-span-1 lg:col-span-1 hidden md:block">
            <div className="sticky top-20 space-y-8">
              {/* --- START: UPDATED SIDEBAR CONTENT --- */}
              <nav className="space-y-2 text-sm">
                <h4 className="font-bold text-gray-800 mb-2">On this page</h4>
                <ul className="space-y-1">
                  {dummyArticle.tableOfContents.map((item) => (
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
                  ))}
                </ul>
              </nav>
              {/* --- END: UPDATED SIDEBAR CONTENT --- */}

              <div className="pt-4 border-t">
                <span className="text-sm text-gray-500 block mb-2">
                  Share this article
                </span>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="icon"
                    className="text-gray-500 hover:text-gray-900"
                  >
                    <Twitter className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="text-gray-500 hover:text-gray-900"
                  >
                    <Facebook className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="text-gray-500 hover:text-gray-900"
                  >
                    <Linkedin className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </aside>

          {/* ... (rest of the article content remains the same) */}

          <article className="md:col-span-3 lg:col-span-4">
            {/* The headings inside this div will need to have matching `id` attributes */}
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              {dummyArticle.title}
            </h1>
            <div className="text-sm text-gray-500 mb-6 flex items-center">
              <Image
                src="/author-avatar.jpg"
                alt={dummyArticle.author ?? ""}
                width={32}
                height={32}
                className="rounded-full mr-2"
              />
              <span>By {dummyArticle.author}</span>
              <span className="mx-2">•</span>
              <span>{dummyArticle.date}</span>
              <span className="mx-2">•</span>
              <span>{dummyArticle.readTime}</span>
            </div>

            <div className="relative aspect-video mb-8 rounded-lg overflow-hidden">
              <Image
                src={dummyArticle.image}
                alt={dummyArticle.title}
                fill
                className="object-cover"
              />
            </div>

            <div
              className="prose prose-sm sm:prose lg:prose-lg xl:prose-xl w-full text-gray-700"
              dangerouslySetInnerHTML={{ __html: dummyArticle.content }}
            />

            {/* Next Article Link */}
            <NextArticleLink article={nextArticle} />

            {/* Subscription CTA */}
            <SubscriptionCTA />
          </article>
        </div>

        {/* Related Articles Section */}
        {relatedArticles && relatedArticles.length > 0 && (
          <section className="mt-12 py-8 border-t">
            <h2 className="text-2xl font-bold mb-6">Related Articles</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedArticles.map((article) => (
                <ArticleCard key={article.title} article={article} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
