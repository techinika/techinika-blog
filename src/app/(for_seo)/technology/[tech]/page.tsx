import OneTechPage from "@/components/pages/technologies/OneTechPage";
import { defaultTags } from "@/lib/utils";
import { getTechBySlug } from "@/supabase/crud/GET/technology";
import { Metadata } from "next";
import React from "react";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tech: string }>;
}): Promise<Metadata> {
  const { tech } = await params;

  const technology = await getTechBySlug(tech);

  const title = `${technology?.name} — Reviews, Insights, and Mentions | Techinika`;
  const description =
    technology?.description ||
    `Discover insights, reviews, and related articles about ${technology?.name} on Techinika.`;

  const image = technology?.icon || "";

  const tags = [technology?.tags, ...defaultTags].filter(
    (tag): tag is string => typeof tag === "string",
  );

  return {
    title,
    description,
    keywords: tags,
    alternates: {
      canonical: `https://techinika.com/technology/${technology?.slug}`,
    },
    openGraph: {
      title,
      description,
      url: `https://techinika.com/technology/${technology?.slug}`,
      siteName: "Techinika",
      locale: "en_RW",
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: `${technology?.name} image`,
        },
      ],
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

async function page({ params }: { params: Promise<{ tech: string }> }) {
  const { tech } = await params;
  return (
    <div>
      <OneTechPage tech={tech} />
    </div>
  );
}

export default page;
