import { SmallArticle } from "./article";

export interface Author {
  id: string;
  created_at: string;
  lang: string;
  name: string;
  bio: string | null;
  image_url: string | null;
  external_link: string | null;
}

export interface User {
  id: string;
  created_at: string;
  nickname: string | null;
}

export interface Author {
  id: string;
  created_at: string;
  lang: string;
  name: string;
  title: string | null;
  bio: string | null;
  image_url: string | null;
  external_link: string | null;
  username: string | null;
  location: string | null;
  x_handle: string | null;
  articles: SmallArticle[];
  github_handle: string | null;
  linkedin_handle: string | null;
}

export interface AuthorCard {
  name: string;
  title: string | null;
  image_url: string | null;
  username: string;
}
