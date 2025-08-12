// app/blog/[slug]/page.tsx
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Facebook, Twitter } from "lucide-react";
import { Header } from "../parts/Header";
import Link from "next/link";

export default function ArticlePage({ article }) {
  return (
    <div className="bg-white text-gray-900">
      <Header />
      <main className="container mx-auto py-8 px-4">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Left Sidebar */}
          <aside className="md:col-span-1 hidden md:block">
            <nav className="space-y-2 text-sm text-gray-600 sticky top-20">
              <Link href="#" className="block hover:text-primary">
                Blog / {article.category}
              </Link>
              <Link href="#" className="block font-semibold text-primary">
                Latest
              </Link>
              <Link href="#" className="block hover:text-primary">
                Tutorials
              </Link>
              <Link href="#" className="block hover:text-primary">
                Launches
              </Link>
              {/* Other links */}
            </nav>
            <div className="mt-8 pt-8 border-t">
              <span className="text-sm text-gray-500 block mb-2">
                Share this article
              </span>
              <div className="flex space-x-2">
                <Button variant="outline" size="icon">
                  <Twitter className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon">
                  <Facebook className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </aside>

          {/* Main Article Content */}
          <article className="md:col-span-3">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              {article.title}
            </h1>
            <div className="text-sm text-gray-500 mb-6">
              <span>By {article.author}</span>
              <span className="mx-2">•</span>
              <span>{article.date}</span>
              <span className="mx-2">•</span>
              <span>{article.category}</span>
            </div>

            <div className="relative aspect-video mb-8">
              <Image
                src={article.image}
                alt={article.title}
                fill
                className="rounded-lg object-cover"
              />
            </div>

            <div className="prose max-w-none text-gray-700">
              <p>{article.content}</p>
            </div>

            <div className="mt-12 pt-8 border-t">
              <h2 className="text-2xl font-semibold mb-4">
                Next on the pipeline
              </h2>
              {/* Could add a component here for "Next" articles */}
            </div>
          </article>
        </div>
      </main>
    </div>
  );
}
