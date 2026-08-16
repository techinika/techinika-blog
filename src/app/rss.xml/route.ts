import { NextResponse } from "next/server";
import { getArticles } from "@/supabase/crud/GET/article";
import { baseUrl } from "@/lib/utils";

export const revalidate = 3600;

const stripCdata = (value: string) =>
  (value ?? "").replace(/\]\]>/g, "] ]>").trim();

export async function GET() {
  const articles = await getArticles(50);

  const items = articles
    .map((article) => {
      const pubDate = article.published_at ?? article.created_at;
      const image = article.thumbnail?.url ?? article.image;
      const author = article.author?.name ?? "Techinika Team";
      const title = stripCdata(article.title);
      const description = stripCdata(article.summary ?? article.title);
      const category = stripCdata(article.category?.name ?? "Technology");

      return `
    <item>
      <title><![CDATA[${title}]]></title>
      <link>${baseUrl}/${article.slug}</link>
      <guid isPermaLink="true">${baseUrl}/${article.slug}</guid>
      <description><![CDATA[${description}]]></description>
      <author><![CDATA[${author}]]></author>
      <category><![CDATA[${category}]]></category>
      <pubDate>${new Date(pubDate).toUTCString()}</pubDate>
      ${
        image
          ? `<enclosure url="${image.replace(/&/g, "&amp;")}" type="image/jpeg" length="0" />`
          : ""
      }
    </item>`;
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Techinika | Rwanda's #1 Tech News &amp; Insights Platform</title>
    <link>${baseUrl}</link>
    <description>A Rwandan voice for technology, startups, and innovation.</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${baseUrl}/rss.xml" rel="self" type="application/rss+xml" />
    ${items}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
