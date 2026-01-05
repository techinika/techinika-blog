import { baseUrl } from "@/lib/utils";
import { getAllDidYouKnows } from "@/supabase/crud/GET/did-you-know";
import { MetadataRoute } from "next";

export default async function factsSitemap(): Promise<MetadataRoute.Sitemap> {
  const facts = await getAllDidYouKnows();

  const factsEntries: MetadataRoute.Sitemap = (facts ?? []).map((item) => ({
    url: `${baseUrl}/did-you-know/${item?.slug}`,
    lastModified: new Date(item?.created_at),
    changeFrequency: "daily",
    priority: 0.8,
  }));

  return [...factsEntries];
}
