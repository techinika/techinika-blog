import OneTechPage from "@/components/pages/technologies/OneTechPage";
import { defaultTags, generateSlug } from "@/lib/utils";
import { getTechBySlug, getTrendingTechnologies } from "@/supabase/crud/GET/technology";
import { Metadata } from "next";
import React from "react";
import { notFound } from "next/navigation";
import Script from "next/script";
import { generateBreadcrumbSchema } from "@/lib/breadcrumb";

export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const technologies = await getTrendingTechnologies();
    return (technologies ?? []).flatMap((tech: any) => {
      const slug = generateSlug(tech?.name) ?? tech?.slug;
      return typeof slug === "string" && slug.length > 0 ? [{ tech: slug }] : [];
    });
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
  const technology = await getTechBySlug(tech);

  if (!technology) notFound();

  const techSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: technology.name,
    description: technology.description || undefined,
    url: `https://techinika.com/technology/${technology.slug}`,
    image: technology.icon || undefined,
  };

  return (
    <div>
      <Script
        id="technology-breadcrumb"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            generateBreadcrumbSchema([
              { name: "Home", url: "/" },
              { name: "Technology", url: "/technology" },
              { name: technology.name, url: "" },
            ]),
          ),
        }}
      />
      <Script
        id="technology-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(techSchema) }}
      />
      <OneTechPage tech={tech} />
    </div>
  );
}

export default page;
