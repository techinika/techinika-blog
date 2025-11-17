import { baseUrl, generateSlug } from "@/lib/utils";
import { getCategories } from "@/supabase/crud/GET/category";
import { MetadataRoute } from "next";

export default async function categoriesSitemap(): Promise<MetadataRoute.Sitemap> {
  const categories = await getCategories();

  const categoryEntries: MetadataRoute.Sitemap = categories.map((cat) => ({
    url: `${baseUrl}/categories/${generateSlug(cat?.name)}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [
    {
      url: `${baseUrl}/categories/all`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    ...categoryEntries,
  ];
}
