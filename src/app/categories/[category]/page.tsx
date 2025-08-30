import CategoryArticlesPage from "@/components/pages/CategoryArticles";
import React from "react";

async function page({ params }: { params: { category: string } }) {
  const { category } = await params;
  return (
    <div>
      <CategoryArticlesPage category_slug={category} />
    </div>
  );
}

export default page;
