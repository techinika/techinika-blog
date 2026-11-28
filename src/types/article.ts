import { Author, User } from "./users";

export type TableOfContentsItem = {
  title: string;
  level: 2 | 3;
  slug: string;
};

export type Asset = {
  id: string;
  name: string;
  url: string;
  type: "image" | "video" | "doc";
  views: number;
  created_at: string;
  updated_at: string;
  author_id: string | null;
};

export type Article = {
  id: string;
  created_at: string;
  updated_at: string | null;
  published_at: string | null;
  title: string;
  slug: string;
  author_id: string | null;
  author: Author | null;
  category: Category | null;
  date: string;
  image: string;
  thumbnail_id: string | null;
  thumbnail: Asset | null;
  category_id: string;
  views: string;
  summary: string;
  ai_summary: string | null;
  tags: string;
  content: string;
  blocks: any[] | null;
  table_of_contents?: TableOfContentsItem[];
  read_time: string;
  sponsored: boolean | null;
  notice?: string | null;
  notice_title?: string | null;
};

export interface JoinedArticle extends Omit<
  Article,
  "author_id" | "category_id"
> {
  author: Author | null;
  category: Category | null;
  contributors: { author: Author }[] | null;
  thumbnail: Asset | null;
}

export type SmallArticle = {
  id: string;
  title: string;
  slug: string;
  image: string;
  thumbnail_id: string | null;
  thumbnail: Asset | null;
  created_at: string;
  updated_at: string | null;
  published_at: string | null;
  summary: string;
  sponsored: boolean | null;
  category?: {
    id: string;
    name: string;
  } | null;
  author?: {
    id: string;
    name: string;
    username: string;
    active: boolean;
  } | null;
};

export interface Category {
  id: string;
  created_at: string;
  lang: string;
  name: string;
}

export interface DidYouKnow {
  id: string;
  created_at: string;
  lang: string;
  title: string;
  content: string;
  summary: string;
  slug: string;
  link: string | null;
}

export interface FeaturedVideo {
  id: string;
  created_at: string;
  lang: string;
  title: string;
  url: string;
  description: string;
  learn_more_links: string[] | null;
}

export interface Tab {
  id: string;
  label: string;
  icon: React.ElementType;
  count: number;
}

export interface Comment {
  id: string;
  user: User;
  user_id: string;
  message: string;
  created_at: string;
  article_id: string;
}
