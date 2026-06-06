import { Metadata } from "next";
import { notFound } from "next/navigation";
import { OneTopicPage } from "@/components/pages/forum/OneTopicPage";
import { getForumTopicBySlug } from "@/supabase/crud/GET/forum";
import { baseUrl } from "@/lib/supabase-constants";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const topic = await getForumTopicBySlug(slug);

  if (!topic) {
    return { title: "Idea Not Found | Techinika" };
  }

  return {
    title: `${topic.title} | Solutions Forum | Techinika`,
    description: topic.description.slice(0, 160),
    alternates: {
      canonical: `${baseUrl}/solutions-forum/${slug}`,
    },
    openGraph: {
      title: `${topic.title} | Solutions Forum | Techinika`,
      description: topic.description.slice(0, 160),
      url: `${baseUrl}/solutions-forum/${slug}`,
      type: "article",
      siteName: "Techinika",
      locale: "en_RW",
    },
  };
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  const topic = await getForumTopicBySlug(slug);

  if (!topic) {
    notFound();
  }

  return <OneTopicPage topicId={topic.id} initialTopic={topic} />;
}
