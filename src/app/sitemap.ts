import { baseUrl, generateSlug, parseSafeDate } from "@/lib/utils";
import { getArticleSlugs } from "@/supabase/crud/GET/article";
import { fetchAllEvents } from "@/supabase/crud/GET/event";
import { getOpportunities } from "@/supabase/crud/GET/opportunity";
import { getFeaturedStartups } from "@/supabase/crud/GET/company";
import { getTrendingTechnologies } from "@/supabase/crud/GET/technology";
import { getAuthors } from "@/supabase/crud/GET/author";
import { getCategories } from "@/supabase/crud/GET/category";
import { getAllDidYouKnows } from "@/supabase/crud/GET/did-you-know";
import { getAllForumTopics } from "@/supabase/crud/GET/forum";
import { MetadataRoute } from "next";

export const revalidate = 3600;

interface SitemapArticleRow {
  slug?: string | null;
  tags?: string | null;
  updated_at?: string | null;
  published_at?: string | null;
  created_at?: string | null;
}

interface SitemapDatedSlugRow {
  slug?: string | null;
  updated_at?: string | null;
  created_at?: string | null;
}

interface SitemapNamedRow {
  name?: string | null;
  slug?: string | null;
}

interface SitemapAuthorRow {
  username?: string | null;
}

interface SitemapForumRow {
  id?: string | null;
  slug?: string | null;
  updated_at?: string | null;
  created_at?: string | null;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticEntries: MetadataRoute.Sitemap = [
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
      url: `${baseUrl}/events`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/opportunities`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/companies`,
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
      url: `${baseUrl}/subscribe`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/did-you-know`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/search`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/technology`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/categories/all`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/solutions-forum`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
  ];

  const [articles, events, opportunities, companies, technologies, authors, categories, facts, forumTopics] =
    await Promise.all([
      getArticleSlugs(10000).catch(() => [] as SitemapArticleRow[]),
      fetchAllEvents().catch(() => [] as SitemapDatedSlugRow[]),
      getOpportunities().catch(() => [] as SitemapDatedSlugRow[]),
      getFeaturedStartups().catch(() => [] as SitemapDatedSlugRow[]),
      getTrendingTechnologies().catch(() => [] as SitemapNamedRow[]),
      getAuthors().catch(() => [] as SitemapAuthorRow[]),
      getCategories().catch(() => [] as SitemapNamedRow[]),
      getAllDidYouKnows().catch(() => [] as SitemapDatedSlugRow[]),
      getAllForumTopics().catch(() => [] as SitemapForumRow[]),
    ]);

  const articleEntries: MetadataRoute.Sitemap = (articles as SitemapArticleRow[]).map((article) => ({
    url: `${baseUrl}/${article?.slug}`,
    lastModified: parseSafeDate(article.updated_at ?? article.published_at ?? article.created_at) ?? new Date(),
    changeFrequency: "daily",
    priority: 0.8,
  }));

  const eventEntries: MetadataRoute.Sitemap = (events as SitemapDatedSlugRow[]).map((e) => ({
    url: `${baseUrl}/events/${e?.slug}`,
    lastModified: parseSafeDate(e.updated_at ?? e.created_at) ?? new Date(),
    changeFrequency: "daily",
    priority: 0.8,
  }));

  const opportunityEntries: MetadataRoute.Sitemap = (opportunities as SitemapDatedSlugRow[]).map((opp) => ({
    url: `${baseUrl}/opportunities/${opp?.slug}`,
    lastModified: parseSafeDate(opp.updated_at ?? opp.created_at) ?? new Date(),
    changeFrequency: "daily",
    priority: 0.8,
  }));

  const companyEntries: MetadataRoute.Sitemap = (companies as SitemapDatedSlugRow[]).map((company) => ({
    url: `${baseUrl}/companies/${company?.slug}`,
    lastModified: parseSafeDate(company.created_at) ?? new Date(),
    changeFrequency: "daily",
    priority: 0.8,
  }));

  const technologyEntries: MetadataRoute.Sitemap = (technologies as SitemapNamedRow[]).map((tech) => ({
    url: `${baseUrl}/technology/${generateSlug(tech?.name ?? "") ?? tech?.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const authorEntries: MetadataRoute.Sitemap = (authors as SitemapAuthorRow[]).map((author) => ({
    url: `${baseUrl}/author/${author?.username}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const categoryEntries: MetadataRoute.Sitemap = (categories as SitemapNamedRow[]).map((cat) => ({
    url: `${baseUrl}/categories/${generateSlug(cat?.name ?? "")}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const factsEntries: MetadataRoute.Sitemap = ((facts ?? []) as SitemapDatedSlugRow[]).map((item) => ({
    url: `${baseUrl}/did-you-know/${item?.slug}`,
    lastModified: parseSafeDate(item.created_at) ?? new Date(),
    changeFrequency: "daily",
    priority: 0.8,
  }));

  const keywordEntries = new Map<string, MetadataRoute.Sitemap[number]>();
  (articles as SitemapArticleRow[]).forEach((article) => {
    if (!article?.tags) return;
    const keywords = article.tags
      .split(",")
      .map((tag: string) => tag.trim().toLowerCase())
      .filter(Boolean);
    keywords.forEach((keyword: string) => {
      const url = `${baseUrl}/keyword/${generateSlug(keyword)}`;
      if (!keywordEntries.has(url)) {
        keywordEntries.set(url, {
          url,
          lastModified: parseSafeDate(article.updated_at ?? article.created_at) ?? new Date(),
          changeFrequency: "daily",
          priority: 0.5,
        });
      }
    });
  });

  const forumEntries: MetadataRoute.Sitemap = ((forumTopics ?? []) as SitemapForumRow[]).map((topic) => ({
    url: `${baseUrl}/solutions-forum/${topic?.slug || topic?.id}`,
    lastModified: parseSafeDate(topic.updated_at ?? topic.created_at) ?? new Date(),
    changeFrequency: "daily",
    priority: 0.8,
  }));

  return [
    ...staticEntries,
    ...articleEntries,
    ...eventEntries,
    ...opportunityEntries,
    ...companyEntries,
    ...technologyEntries,
    ...authorEntries,
    ...categoryEntries,
    ...factsEntries,
    ...forumEntries,
    ...Array.from(keywordEntries.values()),
  ];
}
