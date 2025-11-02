import { Author, FeaturedStartup } from "./article";

export interface FAQ {
  question: string;
  answer: string;
}

export type EventStatus = "Upcoming" | "Past" | "Featured";
export type EventType =
  | "Webinar"
  | "Conference"
  | "Workshop"
  | "Networking"
  | "Launch"
  | "All";

export interface Speaker {
  id: string;
  name: string;
  title: string;
  bio: string;
  org_name: string | null;
  organization: FeaturedStartup;
  profile_picture: string;
  created_at: string;
}

export interface SpeakerType {
    speaker: Speaker,
    note: string
}

export interface EventInterface {
  id: string;
  title: string;
  slug: string;
  lang: string;
  location: string;
  format: EventType;
  seo_description: string;
  full_description: string;
  status: EventStatus;
  publish_status: string;
  created_at: string;
  updated_at: string;
  start_date: string;
  end_date: string;
  faqs: FAQ[];
  organizer: FeaturedStartup;
  contact_person: Author | null;
  speakers: Speaker[];
  partners: FeaturedStartup[];
  external_link: string;
}

export const EVENT_TYPES: EventType[] = [
  "All",
  "Webinar",
  "Conference",
  "Workshop",
  "Networking",
  "Launch",
];

export interface AgendaItem {
  time: string;
  title: string;
  speaker_id: string | null;
}
