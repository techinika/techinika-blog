import { baseUrl } from "@/lib/utils";
import { getArticles } from "@/supabase/crud/GET/article";
import { MetadataRoute } from "next";

export default async function articleSitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getArticles();

  const articleEntries: MetadataRoute.Sitemap =
    articles.map((article) => ({
      url: `${baseUrl}/${article?.slug}`,
      lastModified: new Date(article.created_at),
      changeFrequency: "daily",
      priority: 0.8,
    })) ?? [];

  return [...articleEntries];
}
