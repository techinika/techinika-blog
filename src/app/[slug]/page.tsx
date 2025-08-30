import ArticlePage from "@/components/pages/SingleArticle";
import NotFoundPage from "../not-found";
import { getArticleBySlug } from "@/supabase/crud/GET";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return <NotFoundPage />;
  }

  return {
    title: `${article.title} | Techinika`,
    description: article?.summary,
    authors: [{ name: article.author?.name || "Techinika Team" }],
    alternates: {
      canonical: `https://www.techinika.com/${slug}`,
    },
    keywords: [
      article?.tags,
      "techinika",
      "blog",
      "articles",
      "technology",
      "emerging tech trends",
      "future technology",
      "AI trends 2025",
      "blockchain innovation",
      "cloud computing trends",
      "global digital transformation",
      "quantum computing updates",
      "5G and beyond",
      "green technology",
      "future of work tech",
      "latest tech news",
      "breaking technology news",
      "global IT news",
      "big tech updates",
      "technology industry news",
      "cybersecurity news",
      "space technology news",
      "tech company acquisitions",
      "tech policy news",
      "software release updates",
      "global startups",
      "startup funding news",
      "tech founders stories",
      "startup tips and tricks",
      "venture capital trends",
      "tech accelerator programs",
      "scaling a tech startup",
      "startup pitch tips",
      "bootstrapping strategies",
      "startup tech stack",
      "DIY electronics projects",
      "Raspberry Pi projects",
      "Arduino tutorials",
      "3D printing guides",
      "build your own PC",
      "home automation DIY",
      "robotics for beginners",
      "coding projects for beginners",
      "IoT DIY ideas",
      "tech repair guides",
      "productivity tech tips",
      "cybersecurity best practices",
      "remote work tools",
      "digital privacy tips",
      "computer performance hacks",
      "smartphone optimization tips",
      "cloud storage tips",
      "password management tools",
      "online safety tips",
      "tech troubleshooting guides",
      "latest smartphones 2025",
      "best laptops for developers",
      "gaming accessories reviews",
      "wearable technology reviews",
      "smart home devices 2025",
      "drones buying guide",
      "VR headset reviews",
      "budget tech gadgets",
      "best noise-cancelling headphones",
      "tech unboxing videos",
      "best productivity apps",
      "AI-powered tools",
      "mobile app reviews",
      "design software tips",
      "coding software reviews",
      "free developer tools",
      "app security tips",
      "business software reviews",
      "cloud-based apps",
      "open-source software news",
      "learning to code",
      "AI career paths",
      "tech jobs in demand",
      "becoming a software developer",
      "data science careers",
      "cybersecurity careers",
      "remote tech jobs",
      "top programming languages 2025",
      "free coding resources",
      "IT certification tips",
      "metaverse technology",
      "autonomous vehicles",
      "AI in healthcare",
      "smart city innovations",
      "space exploration tech",
      "augmented reality in education",
      "wearable medical devices",
      "robotics in manufacturing",
      "nanotechnology breakthroughs",
      "AI ethics and regulations",
      "tech myths debunked",
      "best tech podcasts",
      "women in technology",
      "diversity in tech",
      "open-source contributions",
      "e-waste recycling tips",
      "tech conferences 2025",
      "remote collaboration tools",
      "tech influencer trends",
      "future of social media",
      "digital marketing trends",
      "SEO for tech blogs",
      "content marketing strategies",
    ],
    openGraph: {
      title: `${article.title} | Techinika`,
      description: article?.summary,
      url: `https://techinika.com/${slug}`,
      images: [
        {
          url: article?.image,
          width: 1200,
          height: 630,
          alt: article.title,
        },
      ],
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: `${article.title} | Techinika`,
      description: article?.summary,
      images: [article.image],
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <div>
      <ArticlePage slug={slug} />
    </div>
  );
}
