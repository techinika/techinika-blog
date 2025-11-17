import { baseUrl, generateSlug } from "@/lib/utils";
import { getTrendingTechnologies } from "@/supabase/crud/GET/technology";
import { MetadataRoute } from "next";

export default async function techSitemap(): Promise<MetadataRoute.Sitemap> {
  const technologies = await getTrendingTechnologies();

  const technologyEntries: MetadataRoute.Sitemap = technologies.map((tech) => ({
    url: `${baseUrl}/technology/${generateSlug(tech?.name) ?? tech?.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [
    {
      url: `${baseUrl}/technology`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    ...technologyEntries,
  ];
}
