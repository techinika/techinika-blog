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
    robots: {
      index: true,
      follow: true,
      "max-snippet": 160,
    },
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
      images: [
        {
          url: `${baseUrl}/techinika.png`,
          width: 1200,
          height: 630,
          alt: topic.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${topic.title} | Solutions Forum | Techinika`,
      description: topic.description.slice(0, 160),
      images: [`${baseUrl}/techinika.png`],
    },
  };
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  const topic = await resolveTopic(slug);

  if (!topic) {
    notFound();
  }

  const path = topic.slug || topic.id;
  const topicUrl = `${baseUrl}/solutions-forum/${path}`;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "DiscussionForumPosting",
            headline: topic.title,
            text: topic.description,
            datePublished: topic.created_at,
            dateModified: topic.updated_at || topic.created_at,
            inLanguage: "en",
            url: topicUrl,
            author: {
              "@type": "Person",
              name: topic.author_name || "Techinika Member",
            },
            interactionStatistic: {
              "@type": "InteractionCounter",
              interactionType: "https://schema.org/CommentAction",
              userInteractionCount: topic.comment_count ?? 0,
            },
            isPartOf: {
              "@type": "WebPage",
              url: `${baseUrl}/solutions-forum`,
              name: "Solutions Forum",
            },
            publisher: {
              "@type": "Organization",
              name: "Techinika",
              url: baseUrl,
              logo: {
                "@type": "ImageObject",
                url: `${baseUrl}/techinika.png`,
              },
            },
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: baseUrl,
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "Solutions Forum",
                item: `${baseUrl}/solutions-forum`,
              },
              {
                "@type": "ListItem",
                position: 3,
                name: topic.title,
                item: topicUrl,
              },
            ],
          }),
        }}
      />
      <OneTopicPage topicId={topic.id} initialTopic={topic} />
    </>
  );
}
