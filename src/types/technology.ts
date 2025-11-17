import { User } from "./users";

export interface LearnMoreLink {
  title: string;
  href: string;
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
