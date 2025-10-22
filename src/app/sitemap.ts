import { generateSlug } from "@/lib/utils";
import {
  getArticles,
  getAuthors,
  getCategories,
  getFeaturedStartups,
  getOpportunities,
  getTrendingTechnologies,
} from "@/supabase/crud/GET";
import { MetadataRoute } from "next";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getArticles();
  const categories = await getCategories();
  const technologies = await getTrendingTechnologies();
  const companies = await getFeaturedStartups();
  const opportunities = await getOpportunities();
  const authors = await getAuthors();

  const articleEntries: MetadataRoute.Sitemap = articles.map((article) => ({
    url: `https://techinika.com/${article?.slug}`,
    lastModified: new Date(article.created_at),
    changeFrequency: "daily",
    priority: 0.8,
  }));

  const companyEntries: MetadataRoute.Sitemap = companies.map((company) => ({
    url: `https://techinika.com/companies/${company?.slug}`,
    lastModified: new Date(company?.created_at),
    changeFrequency: "daily",
    priority: 0.8,
  }));

  const opportunityEntries: MetadataRoute.Sitemap = opportunities.map(
    (opp) => ({
      url: `https://techinika.com/opportunities/${opp?.slug}`,
      lastModified: new Date(opp?.created_at),
      changeFrequency: "daily",
      priority: 0.8,
    })
  );

  const categoryEntries: MetadataRoute.Sitemap = categories.map((cat) => ({
    url: `https://techinika.com/categories/${generateSlug(cat?.name)}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const technologyEntries: MetadataRoute.Sitemap = technologies.map((tech) => ({
    url: `https://techinika.com/technology/${
      generateSlug(tech?.name) ?? tech?.slug
    }`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const authorEntries: MetadataRoute.Sitemap = authors.map((author) => ({
    url: `https://techinika.com/author/${author?.username}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const keywordEntries: MetadataRoute.Sitemap = articles.flatMap((article) => {
    const keywords = article?.tags
      .split(",")
      .map((tag) => tag.trim().toLowerCase());
    return keywords.map((keyword) => ({
      url: `https://techinika.com/keyword/${generateSlug(keyword)}`,
      lastModified: new Date(article.created_at),
      changeFrequency: "daily",
      priority: 0.5,
    }));
  });

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: "https://techinika.com",
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: "https://techinika.com/contact",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: "https://techinika.com/technology",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: "https://techinika.com/companies",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: "https://techinika.com/opportunities",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
  ];

  return [
    ...staticEntries,
    ...categoryEntries,
    ...articleEntries,
    ...technologyEntries,
    ...companyEntries,
    ...opportunityEntries,
    ...authorEntries,
    ...keywordEntries,
  ];
}
