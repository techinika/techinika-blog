import { User } from "./users";
import { Asset } from "./article";

export interface FeaturedStartup {
  id: string;
  created_at: string;
  lang: string;
  name: string;
  country: string;
  logo_url: string | null;
  image_ref: string | null;
  image: Asset | null;
  description: string;
  learn_more_links: string[] | null;
  industry: string;
  location: string;
  avg_rating: number;
  reviews_count: number;
  status: string;
  is_active?: boolean | null;
  roles: string[];
  is_featured: boolean;
  website: string;
  email: string;
  momo_pay_code?: string | null;
  momo_pay_name?: string | null;
  organizer_emails?: string[] | null;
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

export interface CompanyReview {
  id: number;
  rating: number;
  comment: string;
  user: User | null;
  user_id: string;
  created_at: string;
  company_id: string;
}