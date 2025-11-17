import { baseUrl } from "@/lib/utils";
import { getOpportunities } from "@/supabase/crud/GET/opportunity";
import { MetadataRoute } from "next";

export default async function opportunitiesSitemap(): Promise<MetadataRoute.Sitemap> {
  const opportunities = await getOpportunities();

  const opportunityEntries: MetadataRoute.Sitemap = opportunities.map(
    (opp) => ({
      url: `${baseUrl}/opportunities/${opp?.slug}`,
      lastModified: new Date(opp?.created_at),
      changeFrequency: "daily",
      priority: 0.8,
    })
  );

  return [
    {
      url: `${baseUrl}/opportunities`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    ...opportunityEntries,
  ];
}
