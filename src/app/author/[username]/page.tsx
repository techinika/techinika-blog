import NotFoundPage from "@/app/not-found";
import AuthorPage from "@/components/pages/AuthorPage";
import { getAuthor } from "@/supabase/crud/GET";
import React from "react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const authorData = await getAuthor(username);
  if (!authorData) {
    return <NotFoundPage />;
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
    openGraph: {
      title: `${title} | Techinika`,
      description:
        authorData?.bio ||
        `Explore all articles and insights from ${fullName} on Techinika.`,
      url: `https://techinika.com/author/${authorData?.username}`,
      siteName: "Techinika",
      images: [
        {
          url:
            authorData?.image_url ||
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
        authorData?.bio ||
        `Learn more about ${fullName} and their contributions to Techinika.`,
      images: [
        authorData?.image_url ||
          "https://techinika.com/images/default-author.png",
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
