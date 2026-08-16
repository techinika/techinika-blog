import { notFound } from "next/navigation";
import SearchPage from "@/components/pages/articles/SearchPage";
import { decodeSlug, defaultTags } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ key: string }>;
}) {
  const { key } = await params;

  const decodedKey = decodeSlug(key);

  if (!decodedKey) {
    notFound();
  }

  return {
    title: `Discover new discussions on ${decodedKey} | Techinika`,
    description: `Articles and resources related to the keyword: ${decodedKey} on Techinika.`,
    authors: ["Techinika Team"],
    alternates: {
      canonical: `https://techinika.com/keyword/${key}`,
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

  const decodedKey = decodeSlug(key);
  if (!decodedKey) notFound();

  return (
    <div>
      <SearchPage keyword={key} />
    </div>
  );
}

export default page;
