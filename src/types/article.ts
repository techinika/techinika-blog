// types/index.ts

/**
 * Represents an item in the article's table of contents.
 */
export type TableOfContentsItem = {
  title: string;
  level: 2 | 3;
  slug: string;
};

export type SmallArticle = {
  id: string;
  title: string;
  slug: string;
  image: string;
  created_at: string;
  summary: string;
};

export type Article = {
  created_at: string;
  title: string;
  slug: string;
  author_id: string | null;
  author: Author | null;
  category: Category | null;
  date: string;
  image: string;
  category_id: string;
  views: number;
  summary: string;
  tags: string;
  content: string;
  table_of_contents?: TableOfContentsItem[];
  read_time: string;
};

export interface JoinedArticle
  extends Omit<Article, "author_id" | "category_id"> {
  author: Author | null;
  category: Category | null;
}

export interface Author {
  id: string;
  created_at: string;
  lang: string;
  name: string;
  bio: string | null;
  image_url: string | null;
  external_link: string | null;
}

export interface Category {
  id: string;
  created_at: string;
  lang: string;
  name: string;
}

export interface TrendingTechnology {
  id: string;
  created_at: string;
  lang: string;
  name: string;
  description: string;
  learn_more_links: LearnMoreLink[] | null;
  avg_practicability: number;
  avg_innovation: number;
  avg_usefulness: number;
  avg_difficulty: number;
  total_ratings: number;
  avg_adaptability: number;
  icon: string | null;
  slug: string | null;
  tags: string | null;
  status: string;
}

export interface LearnMoreLink {
  title: string;
  href: string;
}

export interface FeaturedStartup {
  id: string;
  created_at: string;
  lang: string;
  name: string;
  country: string;
  logo_url: string | null;
  description: string;
  learn_more_links: string[] | null;
  industry: string;
  location: string;
  avg_rating: number;
  reviews_count: number;
  status: string;
  roles: string[];
  is_featured: boolean;
  website: string;
  email: string;
  tags: string;
  slug: string;
}

export type CompanyRole =
  | "Hiring"
  | "Event Organizer"
  | "Startup Company"
  | "Partner"
  | "Other";

export type CompanyTab = "events" | "opportunities" | "articles";

export interface QuickByte {
  id: string;
  created_at: string;
  lang: string;
  title: string;
  content: string;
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

export interface User {
  id: string;
  created_at: string;
  nickname: string | null;
}

export interface Review {
  id: string;
  created_at: string;
  tech: TrendingTechnology;
  tech_id: string;
  user_id: string;
  user: User | null;
  comment: string;
  practicability: number;
  innovation: number;
  usefulness: number;
  difficulty: number;
  adaptability: number;
}

export interface Tab {
  id: string;
  label: string;
  icon: React.ElementType;
  count: number;
}

export interface Opportunity {
  id: string;
  title: string;
  slug: string;
  type: "Job" | "Tender" | "Grant" | "Internship" | "Other";
  organization?: string | null;
  companyId?: string | null;
  company: FeaturedStartup | null;
  location: string;
  salary?: string | null;
  application_link?: string | null;
  contact_email?: string | null;
  tags?: string[];
  description: string;
  full_description: string;
  requirements?: string | null;
  benefits?: string | null;
  status: string;
  featured: boolean;
  views: number;
  created_at: string;
  updated_at: string;
  expires_at?: string;
  seo_description?: string | null;
}

export const OPPORTUNITY_TYPES = [
  "All",
  "Job",
  "Tender",
  "Grant",
  "Internship",
  "Other",
] as const;
export type OpportunityType = (typeof OPPORTUNITY_TYPES)[number];

export type EventStatus = "Upcoming" | "Past" | "Featured";
export type EventType =
  | "Webinar"
  | "Conference"
  | "Workshop"
  | "Networking"
  | "Launch"
  | "All";

export interface EventInterface {
  id: string;
  title: string;
  date: Date;
  location: string;
  type: Exclude<EventType, "All">;
  description: string;
  status: EventStatus;
  created_at: string;
}

export const EVENT_TYPES: EventType[] = [
  "All",
  "Webinar",
  "Conference",
  "Workshop",
  "Networking",
  "Launch",
];

export interface CompanyReview {
  id: number;
  rating: number;
  comment: string;
  user: User | null;
  user_id: string;
  created_at: string;
  company_id: string;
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

export interface Comment {
  id: string;
  user: User;
  user_id: string;
  message: string;
  created_at: string;
  article_id: string;
}
