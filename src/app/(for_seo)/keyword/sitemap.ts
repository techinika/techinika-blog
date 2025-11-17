import { baseUrl, generateSlug } from "@/lib/utils";
import { getArticles } from "@/supabase/crud/GET/article";
import { JoinedArticle } from "@/types/article";
import { MetadataRoute } from "next";

export const generateKeywordEntries = (
  articles: JoinedArticle[]
): MetadataRoute.Sitemap => {
  const keywordEntries = new Map<string, MetadataRoute.Sitemap[number]>();

  articles.forEach((article) => {
    if (!article?.tags) return;
    const keywords = article.tags
      .split(",")
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean);

    keywords.forEach((keyword) => {
      const url = `${baseUrl}/keyword/${generateSlug(keyword)}`;
      if (!keywordEntries.has(url)) {
        keywordEntries.set(url, {
          url,
          lastModified: new Date(article.created_at),
          changeFrequency: "daily",
          priority: 0.5,
        });
      }
    });
  });

  return Array.from(keywordEntries.values());
};

export default async function tagSitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getArticles();

  const keywordEntries: MetadataRoute.Sitemap =
    generateKeywordEntries(articles);

  return [...keywordEntries];
}
