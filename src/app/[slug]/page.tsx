import ArticlePage from "@/components/pages/SingleArticle";
import { getArticleBySlug } from "@/lib/utils";
import { notFound } from "next/navigation";

export default function Page({ params }: { params: { slug: string } }) {
  const article = getArticleBySlug(params.slug);

  if (!article) {
    notFound();
  }

  return (
    <div>
      <ArticlePage article={article} />
    </div>
  );
}
