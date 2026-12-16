export interface PortalUser {
  id: string;
  email: string;
  name: string;
  role: string | null;
  isAdmin: boolean;
  isActive: boolean;
  profilePicture: string | null;
}

export type CompanyMemberRole = "owner" | "editor";

export interface TeamMemberEntry {
  email: string;
  role: CompanyMemberRole;
  userId: string | null;
  isPrimaryOwner: boolean;
}

export interface ClaimableCompany {
  id: string;
  name: string;
  slug: string;
  website: string | null;
  websiteDomain: string | null;
  logoUrl: string | null;
  industry: string | null;
  country: string | null;
  isClaimed: boolean;
  maskedEmail: string | null;
  canInstantMatchEmail: boolean;
  canInstantMatchDomain: boolean;
}

export interface CompanyProfile {
  id: string;
  created_at: string;
  lang: string;
  name: string;
  slug: string;
  country: string | null;
  industry: string | null;
  location: string | null;
  description: string | null;
  website: string | null;
  email: string | null;
  logo_url: string | null;
  image_ref: string | null;
  image?: { id: string; url: string; name?: string | null } | null;
  roles: string[];
  tags: string | null;
  learn_more_links: string[];
  status: string;
  is_active: boolean;
  is_featured: boolean;
  momo_pay_code: string | null;
  momo_pay_name: string | null;
  organizer_emails: string[];
  claimed_by_user_id: string | null;
  claimed_at: string | null;
  verification_method: string | null;
  verified_domain: string | null;
  currentUserRole: CompanyMemberRole;
  teamMembers?: TeamMemberEntry[];
}

export interface CompanyEventSummary {
  id: string;
  title: string;
  slug: string;
  lang: string;
  location: string | null;
  format: string;
  status: string;
  publish_status: string;
  start_date: string | null;
  end_date: string | null;
  external_link: string | null;
  seo_description: string | null;
  image_ref?: string | null;
  cover_image_url?: string | null;
  organizer_id: string;
  organizer_emails: string[];
  stats: {
    total: number;
    confirmed: number;
    checkedIn: number;
    pending: number;
  };
}

export interface EventTicketItem {
  id: string;
  event_id: string;
  name: string;
  description: string | null;
  price: number;
  currency: string;
  quantity: number | null;
  sales_start: string | null;
  sales_end: string | null;
  is_active: boolean;
  is_sold_out: boolean;
}

export interface EventScheduleItem {
  id: string;
  event_id: string;
  session_title: string;
  session_description: string | null;
  session_start: string;
  session_end: string;
  location: string | null;
  speakers: string[];
}

export interface EventSpeakerItem {
  linkId: string;
  speakerId: string;
  id: string;
  name: string;
  title: string | null;
  bio: string | null;
  org_name: string | null;
  profile_picture: string | null;
  note: string;
}

export interface EventFormFieldItem {
  id: string;
  event_id: string;
  label: string;
  field_type: string;
  placeholder: string | null;
  options: string[];
  is_required: boolean;
  is_active: boolean;
  sort_order: number;
}

export interface EventPartnerItem {
  id: string;
  company_id: string;
  relationship: string;
  note: string;
  company: {
    id: string;
    name: string;
    slug: string;
    website: string | null;
    logo_url: string | null;
  } | null;
}

export interface EventRegistrationItem {
  id: string;
  status: string;
  ticketId: string | null;
  ticketName: string;
  amount: number;
  currency: string;
  attendeeName: string;
  attendeeEmail: string;
  attendeePhone?: string | null;
  answers?: Record<string, string | boolean | string[]> | null;
  checkedInAt: string | null;
  checkedInBy?: string | null;
  approvedBy?: string | null;
  createdAt: string;
  invoice: {
    id: string;
    status: string;
    payment_method?: string | null;
    payment_reference?: string | null;
    paid_at?: string | null;
    confirmed_by?: string | null;
  } | null;
}

export interface EventDetailBundle {
  event: {
    id: string;
    title: string;
    slug: string;
    lang: string;
    location: string;
    format: string;
    status: string;
    publish_status: string;
    start_date: string;
    end_date: string | null;
    seo_description: string | null;
    full_description: string;
    external_link: string | null;
    image_ref?: string | null;
    cover_image_url?: string | null;
    image?: { id?: string; url: string } | null;
    faqs: Array<{ question: string; answer: string }>;
    organizer_emails: string[];
  };
  meta: {
    id: string;
    is_free: boolean;
    registration_open: boolean;
    requires_approval: boolean;
    capacity: number | null;
  } | null;
  tickets: EventTicketItem[];
  schedule: EventScheduleItem[];
  speakers: EventSpeakerItem[];
  formFields: EventFormFieldItem[];
  partners: EventPartnerItem[];
  registrations: EventRegistrationItem[];
  registrationsPagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  stats: {
    total: number;
    confirmed: number;
    checkedIn: number;
    remaining: number;
    pending: number;
  };
  availablePartners: Array<{ id: string; name: string; slug: string }>;
}

export interface CompanyOpportunityItem {
  id: string;
  title: string;
  slug: string;
  type: "Job" | "Tender" | "Grant" | "Internship" | "Other";
  organization: string | null;
  company_id: string | null;
  location: string;
  salary: string | null;
  application_link: string | null;
  application_method: "dashboard" | "email" | null;
  contact_email: string | null;
  tags: string[];
  description: string;
  full_description: string;
  requirements: string | null;
  benefits: string | null;
  seo_description: string | null;
  hints: {
    bestCandidate?: string;
    winningTips?: string[];
  } | null;
  status: string;
  featured: boolean;
  expires_at: string | null;
  created_at: string;
  applicationsCount: number;
}

export type ApplicationStatus =
  | "new"
  | "shortlisted"
  | "interview"
  | "hired"
  | "rejected";

export interface OpportunityApplicationItem {
  id: string;
  opportunity_id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  portfolio_links: string[] | null;
  cover_letter: string | null;
  company_name: string | null;
  tender_email: string | null;
  resume_url: string | null;
  proposal_url: string | null;
  supporting_docs: Array<{ name: string; url: string }> | null;
  status?: ApplicationStatus | string | null;
  reviewer_notes?: string | null;
  reviewed_by?: string | null;
  reviewed_at?: string | null;
  created_at: string;
}
