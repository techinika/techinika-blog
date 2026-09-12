import OneCategory from "@/components/pages/articles/CategoryArticles";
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

async function page({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const result = await getCategoryPage(category);

  return (
    <div>
      <OneCategory
        categoryName={result?.category?.name || category.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
        categoryDescription={result?.category?.description || ""}
        topArticles={result?.top_articles || []}
        latestArticles={result?.latest_articles || []}
      />
    </div>
  );
}

export default page;
