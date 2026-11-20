import OneTechPage from "@/components/pages/technologies/OneTechPage";
import { defaultTags, generateSlug } from "@/lib/utils";
import { getArticlesByTechnology } from "@/supabase/crud/GET/article-extra";
import {
  getTechBySlug,
  getTechReviews,
  getTrendingTechnologies,
} from "@/supabase/crud/GET/technology";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import React from "react";

export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const technologies = await getTrendingTechnologies();
    return (technologies ?? []).flatMap(
      (tech: { name?: string | null; slug?: string | null }) => {
        const slug = generateSlug(tech?.name ?? "") || tech?.slug;
        return typeof slug === "string" && slug.length > 0
          ? [{ tech: slug }]
          : [];
      },
    );
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tech: string }>;
}): Promise<Metadata> {
  const { tech } = await params;
  const technology = await getTechBySlug(tech);

  if (!technology) {
    return {
      title: "Technology Not Found | Techinika",
      description: "The requested technology profile could not be found.",
    };
  }

  const title = `${technology.name} — Reviews, Insights, and Mentions | Techinika`;
  const description =
    technology.description ||
    `Discover insights, reviews, and related articles about ${technology.name} on Techinika.`;

  const image = technology.icon || "https://techinika.com/techinika.png";

  const tags = [technology.tags, ...defaultTags].filter(
    (tag): tag is string => typeof tag === "string" && tag.length > 0,
  );

  return {
    title,
    description,
    keywords: tags,
    alternates: {
      canonical: `https://techinika.com/technology/${technology.slug}`,
    },
    openGraph: {
      title,
      description,
      url: `https://techinika.com/technology/${technology.slug}`,
      siteName: "Techinika",
      locale: "en_RW",
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: `${technology.name} image`,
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

export default async function Page({
  params,
}: {
  params: Promise<{ tech: string }>;
}) {
  const { tech } = await params;
  const technology = await getTechBySlug(tech);

  if (!technology) {
    notFound();
  }

  const [reviews, articles] = await Promise.all([
    getTechReviews(technology.id),
    getArticlesByTechnology(technology.id),
  ]);

  return (
    <OneTechPage
      tech={tech}
      initialTechnology={technology}
      initialReviews={reviews ?? []}
      initialArticles={articles ?? []}
    />
  );
}
