import { baseUrl } from "@/lib/utils";
import { getFeaturedStartups } from "@/supabase/crud/GET/company";
import { MetadataRoute } from "next";

export default async function companiesSitemap(): Promise<MetadataRoute.Sitemap> {
  const companies = await getFeaturedStartups();

  const companyEntries: MetadataRoute.Sitemap = companies.map((company) => ({
    url: `${baseUrl}/companies/${company?.slug}`,
    lastModified: new Date(company?.created_at),
    changeFrequency: "daily",
    priority: 0.8,
  }));

  return [
    {
      url: `${baseUrl}/companies`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    ...companyEntries,
  ];
}
