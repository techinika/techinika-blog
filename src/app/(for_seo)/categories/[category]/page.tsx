import OneCategory from "@/components/pages/articles/CategoryArticles";
import Script from "next/script";
import { generateCategoryBreadcrumbs } from "@/lib/breadcrumb";
import { generateSlug } from "@/lib/utils";
import { getCategories, getCategoryPage } from "@/supabase/crud/GET/category";
export const dynamicParams = true;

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
    (cat) => generateSlug(cat?.name) === category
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
      images: [{ url: "https://assets.techinika.com/techinika.png", width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

async function page({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { category } = await params;
  const { page } = await searchParams;
  const [result, categories] = await Promise.all([
    getCategoryPage(category),
    getCategories(),
  ]);

  return (
    <div>
      <Script
        id="category-breadcrumb"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateCategoryBreadcrumbs(result?.category?.name ?? category)),
        }}
      />
      <OneCategory
        categoryName={result?.category?.name || category.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
        categoryDescription={result?.category?.description || ""}
        topArticles={result?.top_articles || []}
        latestArticles={result?.latest_articles || []}
        categories={categories ?? []}
        currentSlug={category}
        page={Math.max(1, parseInt(page ?? "1", 10) || 1)}
      />
    </div>
  );
}

export default page;
