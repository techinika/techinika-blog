import { SmallArticle, Asset } from "./article";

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
  image_ref: string | null;
  image: Asset | null;
  external_link: string | null;
  username: string | null;
  location: string | null;
  x_handle: string | null;
  articles: SmallArticle[];
  github_handle: string | null;
  linkedin_handle: string | null;
  active: boolean;
}

export interface AuthorCard {
  name: string;
  title: string | null;
  image_url: string | null;
  image_ref: string | null;
  image: Asset | null;
  username: string;
  active: boolean;
}

export interface Author {
  id: string;
  created_at: string;
  lang: string;
  name: string;
  title: string | null;
  bio: string | null;
  image_url: string | null;
  image_ref: string | null;
  image: Asset | null;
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
  image_ref: string | null;
  image: Asset | null;
  username: string;
}
