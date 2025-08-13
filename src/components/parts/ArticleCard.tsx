// components/article-card.tsx
import Image from "next/image";
import Link from "next/link";

export interface Article {
  image: string;
  title: string;
  content: string;
  author?: string | null;
  date: string;
  readTime: string;
  category: string;
}

export function ArticleCard({ article }: { article: Article }) {
  return (
    <article className="border rounded-lg overflow-hidden shadow-md transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1">
      <div className="relative aspect-video">
        <Image
          src={article.image}
          alt={article.title}
          fill
          className="object-cover"
        />
      </div>
      <div className="p-4">
        <h3 className="text-lg font-semibold mb-2">
          <Link href={`/${article.title.replace(/\s+/g, "-").toLowerCase()}`}>
            {article.title}
          </Link>
        </h3>
        <p className="text-sm text-gray-600 line-clamp-3 mb-2">
          {article.content}
        </p>
        <div className="text-xs text-gray-500">
          {article.author && <span>{article.author} • </span>}
          <span>
            {article.date} • {article.readTime}
          </span>
        </div>
      </div>
    </article>
  );
}
