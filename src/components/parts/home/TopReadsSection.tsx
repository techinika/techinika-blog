
import { TrendingUp, Eye, ChevronRight } from "lucide-react";
import { JoinedArticle } from "@/types/article";
import Link from "next/link";
import Image from "next/image";

export const TopReadSection = ({
  articles = [],
}: {
  articles: JoinedArticle[];
}) => {
  const topArticles = articles ?? [];

  if (topArticles.length === 0) return null;

  return (
    <section className="bg-white py-12 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header - Simple & Clean */}
        <div className="flex items-end justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 text-primary rounded-lg">
              <TrendingUp size={20} />
            </div>
            <h2 className="text-xl font-bold text-gray-900 tracking-tight">
              Most Read Stories
            </h2>
          </div>
          <button className="text-sm font-semibold text-primary hover:text-primary/80 flex items-center gap-1 transition-colors">
            View all <ChevronRight size={16} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {topArticles.map((article, index) => (
            <Link key={article?.slug} href={`/${article?.slug}`}>
              <div className="group cursor-pointer flex flex-col">
                <div className="relative aspect-16/10 mb-3 rounded-xl overflow-hidden bg-gray-100">
                  <Image
                    src={article?.thumbnail?.url ?? article?.image ?? "/techinika.png"}
                    alt={article.title}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-2 left-2 px-2 py-1 bg-black/60 backdrop-blur-md text-white text-[10px] font-black rounded-md">
                    #{index + 1}
                  </div>
                </div>

                <div className="flex flex-col grow">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-[10px] font-bold text-primary uppercase tracking-wider">
                      {article.category?.name || "Article"}
                    </span>
                    <span className="text-gray-300">•</span>
                    <span className="flex items-center gap-1 text-[10px] font-medium text-gray-500">
                      <Eye size={12} /> {article?.views ?? 0}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-gray-900 leading-snug line-clamp-2 group-hover:text-primary transition-colors">
                    {article.title}
                  </h3>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TopReadSection;
