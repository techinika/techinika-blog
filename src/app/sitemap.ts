import { baseUrl } from "@/lib/utils";

type SitemapIndexFile = {
  url: string;
  lastModified?: string | Date;
  changeFrequency?:
    | "daily"
    | "monthly"
    | "always"
    | "hourly"
    | "weekly"
    | "yearly"
    | "never";
  priority?: number;
};

export default async function sitemap(): Promise<SitemapIndexFile[]> {
  const staticEntries: SitemapIndexFile[] = [
    {
      url: `${baseUrl}`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/articles/sitemap.xml`,
      lastModified: new Date(),
    },
    {
      url: `${baseUrl}/author/sitemap.xml`,
      lastModified: new Date(),
    },
    {
      url: `${baseUrl}/companies/sitemap.xml`,
      lastModified: new Date(),
    },
    {
      url: `${baseUrl}/opportunities/sitemap.xml`,
      lastModified: new Date(),
    },
    {
      url: `${baseUrl}/keyword/sitemap.xml`,
      lastModified: new Date(),
    },
    {
      url: `${baseUrl}/categories/sitemap.xml`,
      lastModified: new Date(),
    },
    {
      url: `${baseUrl}/technology/sitemap.xml`,
      lastModified: new Date(),
    },
    {
      url: `${baseUrl}/events/sitemap.xml`,
      lastModified: new Date(),
    },
  ];

  return staticEntries;
}
