// app/page.tsx
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { ArticleCard } from "../parts/ArticleCard";
import { Header } from "../parts/Header";
import { mainArticle, secondaryArticles } from "@/content/articles";

export default function HomePage() {
  const tabs = [
    "Latest",
    "Tutorials",
    "Launches",
    "Releases",
    "Features",
    "Announcements",
  ];

  return (
    <div className="bg-white text-gray-900">
      <Header />
      <main className="container mx-auto py-8 px-4">
        <section className="mb-8">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Main Featured Article */}
            <div className="relative aspect-[3/2] md:aspect-auto">
              <div className="absolute -top-4 -left-4 w-24 h-24 bg-teal-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
              <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
              <Image
                src="/image.png"
                alt={mainArticle.title}
                fill
                className="rounded-lg object-cover"
              />
            </div>
            <div className="flex flex-col justify-center">
              <Badge variant="outline" className="w-fit mb-2">
                #{mainArticle.category}
              </Badge>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">
                <Link
                  href={`/${mainArticle.title
                    .replace(/\s+/g, "-")
                    .toLowerCase()}`}
                >
                  {mainArticle.title}
                </Link>
              </h1>
              <p className="text-gray-600 mb-4">{mainArticle.content}</p>
              <div className="flex items-center text-sm text-gray-500">
                <Image
                  src={mainArticle?.image}
                  alt={mainArticle.author}
                  width={32}
                  height={32}
                  className="rounded-full mr-2 border-2 border-red-500"
                />
                <span>
                  {mainArticle.author}
                  <span className="mx-1">•</span>
                  {mainArticle.date}
                  <span className="mx-1">•</span>
                  {mainArticle.readTime}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Secondary Articles Section */}
        <section>
          <div className="flex space-x-4 border-b mb-6 pb-2">
            {tabs.map((tab) => (
              <Link
                href="#"
                key={tab}
                className={`text-sm pb-2 ${
                  tab === "Latest"
                    ? "font-semibold text-primary border-b-2 border-primary"
                    : "hover:text-gray-600"
                }`}
              >
                {tab}
              </Link>
            ))}
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {secondaryArticles.map((article, index) => (
              <ArticleCard key={index} article={article} />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
