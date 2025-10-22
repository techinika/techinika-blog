import AuthorPage from "@/components/pages/AuthorPage";
import React from "react";
import { Metadata } from "next";
import { getAuthorByUsername } from "@/supabase/crud/GET";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;

  const author = await getAuthorByUsername(username);

  const fullName = author?.name || author?.username;
  const title = author?.title ? `${author?.title} — ${fullName}` : fullName;

  return {
    title: `${fullName} | Techinika`,
    description:
      author?.bio ||
      `Read articles and insights from ${fullName} on technology, startups, and innovation in Rwanda.`,
    openGraph: {
      title: `${title} | Techinika`,
      description:
        author?.bio ||
        `Explore all articles and insights from ${fullName} on Techinika.`,
      url: `https://techinika.com/author/${author?.username}`,
      siteName: "Techinika",
      images: [
        {
          url:
            author?.image_url ||
            "https://techinika.com/images/default-author.png",
          width: 800,
          height: 800,
          alt: `${fullName} — Techinika Author`,
        },
      ],
      locale: "en_US",
      type: "profile",
    },
    twitter: {
      card: "summary_large_image",
      title: `${fullName} | Techinika`,
      description:
        author?.bio ||
        `Learn more about ${fullName} and their contributions to Techinika.`,
      images: [
        author?.image_url || "https://techinika.com/images/default-author.png",
      ],
    },
  };
}

async function page({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  return (
    <div>
      <AuthorPage username={username} />
    </div>
  );
}

export default page;
