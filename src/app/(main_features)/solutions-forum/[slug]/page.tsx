import { Metadata } from "next";
import { notFound } from "next/navigation";
import { OneTopicPage } from "@/components/pages/forum/OneTopicPage";
import { getForumTopicBySlug, getOneForumTopic } from "@/supabase/crud/GET/forum";
import { baseUrl } from "@/lib/supabase-constants";

async function resolveTopic(slugOrId: string) {
  console.log(`[resolveTopic] Attempting to resolve: ${slugOrId}`);
  let topic = await getForumTopicBySlug(slugOrId);
  if (!topic) {
    console.log(`[resolveTopic] Slug lookup failed for: ${slugOrId}. Falling back to ID lookup.`);
    topic = await getOneForumTopic(slugOrId);
  }
  console.log(`[resolveTopic] Result for ${slugOrId}: ${topic ? topic.title : 'Not Found'}`);
  return topic;
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  console.log(`[generateMetadata] Received slug: ${slug}`);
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
  console.log(`[Page Component] Received slug: ${slug}`);
  const topic = await resolveTopic(slug);

  if (!topic) {
    console.log(`[Page Component] Topic not found for slug: ${slug}. Triggering notFound().`);
    notFound();
  }

  console.log(`[Page Component] Topic found: ${topic.title} (ID: ${topic.id}, Slug: ${topic.slug})`);
  return <OneTopicPage topicId={topic.id} initialTopic={topic} />;
}
