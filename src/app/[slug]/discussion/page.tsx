import ArticleCommentsPage from "@/components/pages/ArticleDiscussionPage";
import React from "react";

async function page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <div>
      <ArticleCommentsPage slug={slug} />s
    </div>
  );
}

export default page;
