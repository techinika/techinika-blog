import { Metadata } from "next";
import { notFound } from "next/navigation";
import { OneTopicPage } from "@/components/pages/forum/OneTopicPage";
import { getForumTopicBySlug, getOneForumTopic } from "@/supabase/crud/GET/forum";
import { baseUrl } from "@/lib/supabase-constants";

export const revalidate = 60;

async function resolveTopic(slugOrId: string) {
  let topic = await getForumTopicBySlug(slugOrId);
  if (!topic) {
    topic = await getOneForumTopic(slugOrId);
  }
  return topic;
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const topic = await resolveTopic(slug);

  if (!topic) {
    return { title: "Idea Not Found | Techinika" };
  }

  const path = topic.slug || topic.id;

  return {
    title: `${topic.title} | Solutions Forum | Techinika`,
    description: topic.description.slice(0, 160),
    alternates: {
      canonical: `${baseUrl}/solutions-forum/${path}`,
    },
    openGraph: {
      title: `${topic.title} | Solutions Forum | Techinika`,
      description: topic.description.slice(0, 160),
      url: `${baseUrl}/solutions-forum/${path}`,
      type: "article",
      siteName: "Techinika",
      locale: "en_RW",
    },
  };
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  const topic = await resolveTopic(slug);

  if (!topic) {
    notFound();
  }

  return <OneTopicPage topicId={topic.id} initialTopic={topic} />;
}
