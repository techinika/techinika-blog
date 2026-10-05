import AuthorPage from "@/components/pages/AuthorPage";
import { getAuthor, getAuthorArticles } from "@/supabase/crud/GET/author";
import { notFound } from "next/navigation";
import Script from "next/script";
import { getAuthors } from "@/supabase/crud/GET/author";
import React from "react";

export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const authors = await getAuthors();
    return (authors ?? []).flatMap((author) =>
      typeof author.username === "string" && author.username.length > 0
        ? [{ username: author.username }]
        : [],
    );
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const authorData = await getAuthor(username);

  const fullName = authorData?.name || authorData?.username;
  const title = authorData?.title
    ? `${authorData?.title} — ${fullName}`
    : fullName;

  return {
    title: `${fullName} | Techinika`,
    description:
      authorData?.bio ||
      `Read articles and insights from ${fullName} on technology, startups, and innovation in Rwanda.`,
    alternates: {
      canonical: `https://techinika.com/author/${authorData?.username}`,
    },
    keywords: [
      fullName || "",
      "Techinika author",
      "Rwanda tech writer",
      "technology journalist",
    ],
    twitter: {
      card: "summary_large_image",
      title: `${fullName} | Techinika`,
      description:
        authorData?.bio ||
        `Learn more about ${fullName} and their contributions to Techinika.`,
      images: [
        authorData?.image?.url ||
          authorData?.image_url ||
          "https://techinika.com/techinika.png",
      ],
    },
    openGraph: {
      title: `${title} | Techinika`,
      description:
        authorData?.bio ||
        `Explore all articles and insights from ${fullName} on Techinika.`,
      url: `https://techinika.com/author/${authorData?.username}`,
      siteName: "Techinika",
      locale: "en_RW",
      type: "profile",
      images: [
        {
          url:
            authorData?.image?.url ||
            authorData?.image_url ||
            "https://techinika.com/techinika.png",
          width: 1200,
          height: 630,
          alt: fullName,
        },
      ],
    },
  };
}

async function page({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const authorData = await getAuthor(username);

  if (!authorData) notFound();

  const initialArticles = await getAuthorArticles(authorData.id, 9, 0);

  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: authorData.name,
    url: `https://techinika.com/author/${authorData.username}`,
    image: authorData?.image?.url || authorData?.image_url || undefined,
    jobTitle: authorData?.title || undefined,
    description: authorData?.bio || undefined,
    worksFor: { "@type": "Organization", name: "Techinika" },
  };

  return (
    <div>
      <Script
        id="author-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
      />
      <AuthorPage
        username={username}
        initialAuthor={authorData}
        initialArticles={initialArticles}
      />
    </div>
  );
}

export default page;
