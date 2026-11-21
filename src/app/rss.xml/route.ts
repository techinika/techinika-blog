import { NextResponse } from "next/server";
import { getArticles } from "@/supabase/crud/GET/article";
import { baseUrl, normalizeHttpUrl } from "@/lib/utils";

export const revalidate = 3600;

const stripCdata = (value: string) =>
  (value ?? "").replace(/\]\]>/g, "] ]>").trim();

const escapeXmlAttr = (value: string) =>
  (value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

export async function GET() {
  const articles = await getArticles(50);

  const items = articles
    .map((article) => {
      const rawPubDate = article.published_at ?? article.created_at;
      const parsedDate = rawPubDate ? new Date(rawPubDate) : new Date();
      const pubDateStr = Number.isNaN(parsedDate.getTime())
        ? new Date().toUTCString()
        : parsedDate.toUTCString();

      const rawImage = article.thumbnail?.url ?? article.image;
      const safeImage = normalizeHttpUrl(rawImage);
      const author = article.author?.name ?? "Techinika Team";
      const title = stripCdata(article.title);
      const description = stripCdata(article.summary ?? article.title);
      const category = stripCdata(article.category?.name ?? "Technology");
      const safeUrl = escapeXmlAttr(`${baseUrl}/${encodeURIComponent(article.slug || "")}`);

      return `
    <item>
      <title><![CDATA[${title}]]></title>
      <link>${safeUrl}</link>
      <guid isPermaLink="true">${safeUrl}</guid>
      <description><![CDATA[${description}]]></description>
      <author><![CDATA[${author}]]></author>
      <category><![CDATA[${category}]]></category>
      <pubDate>${pubDateStr}</pubDate>
      ${
        safeImage
          ? `<enclosure url="${escapeXmlAttr(safeImage)}" type="image/jpeg" length="0" />`
          : ""
      }
    </item>`;
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Techinika | Rwanda's #1 Tech News &amp; Insights Platform</title>
    <link>${escapeXmlAttr(baseUrl)}</link>
    <description>A Rwandan voice for technology, startups, and innovation.</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${escapeXmlAttr(`${baseUrl}/rss.xml`)}" rel="self" type="application/rss+xml" />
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
