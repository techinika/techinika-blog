// app/blog/[slug]/page.tsx
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Facebook, Twitter } from "lucide-react";
import { Header } from "../parts/Header";
import Link from "next/link";
import { mainArticle } from "@/content/articles";

export default function ArticlePage() {
  return (
    <div className="bg-white text-gray-900">
      <Header />
      <main className="container mx-auto py-8 px-4">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Left Sidebar */}
          <aside className="md:col-span-1 hidden md:block">
            <nav className="space-y-2 text-sm text-gray-600 sticky top-20">
              <Link href="#" className="block hover:text-primary">
                Blog / Tutorials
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
              {mainArticle.title}
            </h1>
            <div className="text-sm text-gray-500 mb-6">
              <span>By {mainArticle.author}</span>
              <span className="mx-2">•</span>
              <span>{mainArticle.date}</span>
              <span className="mx-2">•</span>
              <span>{mainArticle.category}</span>
            </div>

            <div className="relative aspect-video mb-8">
              <Image
                src="/placeholder-image-5.jpg"
                alt={mainArticle.title}
                fill
                className="rounded-lg object-cover"
              />
            </div>

            <div className="prose max-w-none text-gray-700">
              <p>
                Docker is totaling up to more than 318 billion downloads of
                container images. With millions of applications available on
                Docker Hub, container-based applications are popular and make an
                easy way to get started.
              </p>
              <p>
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed
                nonne est bonum delectationem et dolorem. Quis est qui non omni
                tempore, omni ex parte, omni studio et animo, tum, ut ita dicam,
                toto corpore, in his fere.{" "}
              </p>
              {/* Add more content here */}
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
