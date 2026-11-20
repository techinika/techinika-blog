import AuthorPage from "@/components/pages/AuthorPage";
import {
  getAuthor,
  getAuthorArticles,
  getAuthorContributedArticles,
  getAuthors,
} from "@/supabase/crud/GET/author";
import { notFound } from "next/navigation";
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

  if (!authorData) {
    return {
      title: "Author Not Found | Techinika",
      description: "The requested author profile could not be found.",
    };
  }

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
    twitter: {
      card: "summary_large_image",
      title: `${fullName} | Techinika`,
      description:
        authorData?.bio ||
        `Learn more about ${fullName} and their contributions to Techinika.`,
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const authorData = await getAuthor(username);

  if (!authorData) {
    notFound();
  }

  const [initialArticles, initialContributed] = await Promise.all([
    getAuthorArticles(authorData.id, 100, 0),
    getAuthorContributedArticles(authorData.id, 100, 0),
  ]);

  return (
    <AuthorPage
      username={username}
      initialAuthor={authorData}
      initialArticles={initialArticles}
      initialContributedArticles={initialContributed}
    />
  );
}
