// types/index.ts

/**
 * Represents an item in the article's table of contents.
 */
export type TableOfContentsItem = {
  title: string;
  level: 2 | 3; // Use 2 or 3 to represent h2 and h3 tags
  slug: string; // The URL-friendly ID for the anchor link
};

/**
 * Represents a single blog article with all its properties.
 */
export type Article = {
  title: string;
  slug: string;
  author: string | null;
  date: string;
  readTime: string;
  image: string;
  category: string;
  content: string;
  tableOfContents?: TableOfContentsItem[]; // The table of contents is optional
};
