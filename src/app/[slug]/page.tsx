import ArticlePage from "@/components/pages/SingleArticle";

export default async function Page({ params }: { params: { slug: string } }) {
  const { slug } = await params;

  return (
    <div>
      <ArticlePage slug={slug} />
    </div>
  );
}
