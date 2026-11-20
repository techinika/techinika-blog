import OneCategory from "@/components/pages/articles/CategoryArticles";
import { generateSlug } from "@/lib/utils";
import {
  getCategories,
  getCategoryArticleCounts,
  getCategoryPage,
  getTotalArticleCount,
} from "@/supabase/crud/GET/category";

export const dynamicParams = true;
const PAGE_SIZE = 9;

export async function generateStaticParams() {
  try {
    const categories = await getCategories();
    return (categories ?? []).flatMap((cat) =>
      typeof cat?.name === "string" && cat.name.length > 0
        ? [{ category: generateSlug(cat.name) }]
        : [],
    );
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;

  const categories = await getCategories();

  const currentCategory = categories.find(
    (cat) => generateSlug(cat?.name) === category,
  );

  if (!currentCategory) {
    return {
      title: "Category Not Found",
      description: "The category you are looking for does not exist.",
    };
  }

  const title = `${currentCategory?.name} Articles - Techinika`;
  const description = `Browse articles related to ${currentCategory?.name}.`;

  return {
    title,
    description,
    alternates: {
      canonical: `https://techinika.com/categories/${category}`,
    },
    openGraph: {
      title,
      description,
      url: `https://techinika.com/categories/${category}`,
      siteName: "Techinika",
      locale: "en_RW",
      type: "website",
      images: [
        {
          url: "https://assets.techinika.com/techinika.png",
          width: 1200,
          height: 630,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { category } = await params;
  const resolvedSearchParams = await searchParams;
  const parsedPage = Number(resolvedSearchParams?.page || "1");
  const requestedPage =
    Number.isFinite(parsedPage) && parsedPage > 0 ? Math.floor(parsedPage) : 1;

  const [result, categories, articleCounts, totalCount] = await Promise.all([
    getCategoryPage(category),
    getCategories(),
    getCategoryArticleCounts(),
    getTotalArticleCount(),
  ]);

  const allArticles = result?.all_articles ?? [];
  const totalPages = Math.max(1, Math.ceil(allArticles.length / PAGE_SIZE));
  const currentPage = Math.min(requestedPage, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const paginatedArticles = allArticles.slice(start, start + PAGE_SIZE);

  return (
    <OneCategory
      categorySlug={category}
      categoryName={
        result?.category?.name ||
        category
          .replace(/-/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase())
      }
      categoryDescription={result?.category?.description || ""}
      articles={paginatedArticles}
      totalCategoryArticles={allArticles.length}
      currentPage={currentPage}
      totalPages={totalPages}
      categories={categories}
      articleCounts={articleCounts}
      totalCount={totalCount}
    />
  );
}
