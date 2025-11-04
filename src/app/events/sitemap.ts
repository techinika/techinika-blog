import { baseUrl } from "@/lib/utils";
import { fetchAllEvents } from "@/supabase/crud/GET/event";
import { MetadataRoute } from "next";

export default async function opportunitiesSitemap(): Promise<MetadataRoute.Sitemap> {
  const events = await fetchAllEvents();

  const eventsEntries: MetadataRoute.Sitemap = events.map((e) => ({
    url: `${baseUrl}/events/${e?.slug}`,
    lastModified: new Date(e?.created_at),
    changeFrequency: "daily",
    priority: 0.8,
  }));

  return [
    {
      url: `${baseUrl}/events`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    ...eventsEntries,
  ];
}
