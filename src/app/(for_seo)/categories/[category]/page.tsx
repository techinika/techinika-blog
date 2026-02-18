import CategoryArticlesPage from "@/components/pages/articles/CategoryArticles";
import { generateSlug } from "@/lib/utils";
import { getCategories } from "@/supabase/crud/GET/category";
import React from "react";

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
    openGraph: {
      title,
      description,
      url: `https://techinika.com/categories/${category}`,
      siteName: "Techinika",
      type: "website",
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
  return (
    <div>
      <CategoryArticlesPage category_slug={category} />
    </div>
  );
}

export default page;
