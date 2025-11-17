import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api", "/auth", "/dashboard"],
    },
    sitemap: "https://techinika.com/sitemap.xml",
  };
}
