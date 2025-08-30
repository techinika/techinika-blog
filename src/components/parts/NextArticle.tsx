import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { JoinedArticle } from "@/types/article";

export function NextArticleLink({ article }: { article: JoinedArticle }) {
  if (!article) return null;

  return (
    <div className="bg-white p-6 rounded-lg my-12 border shadow-md flex items-center transition-all duration-300 hover:shadow-lg hover:bg-gray-50">
      <div className="flex-1">
        <h4 className="text-sm font-semibold text-gray-500 mb-1">Up Next</h4>
        <Link
          href={`/blog/${article.title.replace(/\s+/g, "-").toLowerCase()}`}
          className="text-xl font-bold text-gray-900 hover:underline"
        >
          {article.title}
        </Link>
        <p className="text-sm text-gray-600 mt-2">
          By {article?.author?.name ?? "Techinika Team"} • {article.read_time}
        </p>
      </div>
      <ArrowRight className="h-6 w-6 text-primary ml-4" />
    </div>
  );
}
