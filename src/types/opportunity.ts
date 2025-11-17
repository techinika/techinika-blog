import { FeaturedStartup } from "./company";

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
  hints: {
    bestCandidate: string;
    winningTips: string[];
  };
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
