import { baseUrl } from "@/lib/utils";
import { getAuthors } from "@/supabase/crud/GET";
import { MetadataRoute } from "next";

export default async function authorSitemap(): Promise<MetadataRoute.Sitemap> {
  const authors = await getAuthors();

  console.log(authors);

  const authorEntries: MetadataRoute.Sitemap =
    authors.map((author) => ({
      url: `${baseUrl}/author/${author?.username}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    })) ?? [];

  return [...authorEntries];
}
