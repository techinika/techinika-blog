import NotFoundPage from "@/app/not-found";
import SearchPage from "@/components/pages/SearchPage";
import { decodeSlug, defaultTags } from "@/lib/utils";
import React from "react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ key: string }>;
}) {
  const { key } = await params;

  const decodedKey = decodeSlug(key);

  if (!decodedKey) {
    return <NotFoundPage />;
  }

  return {
    title: `Discover new discussions on ${decodedKey} | Techinika`,
    description: `Articles and resources related to the keyword: ${decodedKey} on Techinika.`,
    authors: ["Techinika Team"],
    alternates: {
      canonical: `https://www.techinika.com/keyword/${key}`,
    },
    keywords: [...defaultTags],
    openGraph: {
      title: `Keyword: ${decodedKey} | Techinika`,
      description: `Articles and resources related to the keyword: ${decodedKey} on Techinika.`,
      url: `https://techinika.com/keyword/${key}`,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: `Keyword: ${decodedKey} | Techinika`,
      description: `Articles and resources related to the keyword: ${decodedKey} on Techinika.`,
    },
  };
}

async function page({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;

  return (
    <div>
      <SearchPage keyword={key} />
    </div>
  );
}

export default page;
