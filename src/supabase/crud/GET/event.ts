/* eslint-disable @typescript-eslint/no-explicit-any */
import supabase from "@/supabase/supabase";
import {
  CompanyEvent,
  EventInterface,
  PartnerType,
  SpeakerType,
} from "@/types/event";

function formatEvent(event: any): EventInterface {
  return {
    id: event.id,
    title: event.title,
    slug: event.slug,
    lang: event.lang,
    location: event.location,
    format: event.format,
    seo_description: event.seo_description,
    full_description: event.full_description,
    status: event.status,
    publish_status: event.publish_status,
    views: event.views ?? 0,
    created_at: event.created_at,
    updated_at: event.updated_at,
    start_date: event.start_date,
    end_date: event.end_date,
    faqs: event.faqs || [],
    organizer: event.organizer,
    contact_person: event.contact_person,
    speakers: event.event_speakers?.map((s: any) => s.speaker) ?? [],
    partners:
      event.event_companies
        ?.filter((c: any) => c.relationship === "partner")
        .map((c: any) => c.company) ?? [],
    external_link: event?.external_link,
    external_link_clicks: event?.external_link_clicks || "0",
  };
}

const EVENT_SELECT = `
  *,
  event_speakers (
    note,
    speaker:speakers (
      id,
      name,
      title,
      bio,
      org_name,
      profile_picture,
      created_at,
      organization:featured_startups (id, name)
    )
  ),
  event_companies (
    relationship,
    note,
    company:featured_startups (
      id,
      name,
      logo_url,
      image_ref,
      image:assets!image_ref(id, url),
      created_at,
      website
    )
  )
`;

export async function fetchAllEvents(): Promise<EventInterface[]> {
  const { data: events, error } = await supabase
    .from("events")
    .select(EVENT_SELECT)
    .eq("publish_status", "published")
    .order("start_date", { ascending: false });

  if (error) {
    console.error("Error fetching events:", error);
    return [];
  }

  return (events ?? []).map(formatEvent);
}

export async function getEventBySlug(
  eventId: string,
): Promise<EventInterface | null> {
  const { data, error } = await supabase
    .from("events")
    .select(EVENT_SELECT)
    .eq("slug", eventId)
    .eq("publish_status", "published")
    .single();

  if (error) {
    console.error("Error fetching event:", error);
    return null;
  }

  return data ? formatEvent(data) : null;
}

export const getEventSpeakers = async (
  eventId: string,
): Promise<SpeakerType[]> => {
  try {
    const { data, error } = await supabase
      .from("event_speakers")
      .select(
        `
        *,
        speaker:speakers (
            id,
            name,
            title,
            bio,
            org_name,
            profile_picture,
            created_at,
            organization:featured_startups (
                id,
                name
            )
        )
      )
      `,
      )
      .eq("event_id", eventId);

    if (error) {
      console.error("Error fetching event speakers:", error);
      return [];
    }

    return (data ?? []).map((item: any) => ({
      speaker: item.speaker,
      note: item.note,
    })) as SpeakerType[];
  } catch (err) {
    console.error("Unexpected error fetching event speakers:", err);
    return [];
  }
};

export const getEventCompanies = async (
  eventId: string,
): Promise<PartnerType[]> => {
  try {
    const { data, error } = await supabase
      .from("event_companies")
      .select(
        `
        *,
        company:featured_startups (
            id,
            name,
            logo_url,
            image_ref,
            image:assets!image_ref(id, url),
            created_at,
            website
        )
      )
      `,
      )
      .eq("event_id", eventId);

    if (error) {
      console.error("Error fetching companies by event:", error);
      return [];
    }

    return (data ?? []).map((item: any) => ({
      id: item.id,
      company: item.company,
      relationship: item.relationship,
      note: item.note,
    })) as PartnerType[];
  } catch (err) {
    console.error("Unexpected error fetching event companies:", err);
    return [];
  }
};

export const getCompanyEvents = async (
  companyId: string,
): Promise<CompanyEvent[]> => {
  try {
    const { data, error } = await supabase
      .from("event_companies")
      .select(
        `
        *,
        event:events (
            id,
            title,
            slug,
            start_date
        )
      )
      `,
      )
      .eq("company_id", companyId);

    if (error) {
      console.error("Error fetching company events:", error);
      return [];
    }

    return (data ?? []).map((item: any) => ({
      id: item.id,
      event: item.event,
      relationship: item.relationship,
      note: item.note,
    })) as CompanyEvent[];
  } catch (err) {
    console.error("Unexpected error fetching company events:", err);
    return [];
  }
};

export async function getEventSchedule(eventId: string) {
  try {
    const { data, error } = await supabase
      .from("event_schedule")
      .select("*")
      .eq("event_id", eventId)
      .order("session_start", { ascending: true });

    if (error) {
      console.error("Error fetching schedule:", error);
      return [];
    }

    return data ?? [];
  } catch (err) {
    console.error("Unexpected error fetching schedule:", err);
    return [];
  }
}

export async function getEventMetaDetails(eventId: string) {
  if (!eventId) return null;

  try {
    const { data } = await supabase
      .from("event_meta_details")
      .select("*")
      .eq("event_id", eventId)
      .single();

    return data ?? null;
  } catch (error) {
    return null;
  }
}

export async function getEventTickets(eventId: string) {
  if (!eventId) return [];

  try {
    const { data } = await supabase
      .from("event_tickets")
      .select("*")
      .eq("event_id", eventId)
      .eq("is_active", true)
      .order("price", { ascending: true });

    return data ?? [];
  } catch (error) {
    return [];
  }
}

export async function getEventFormFields(eventId: string) {
  if (!eventId) return [];

  try {
    const { data } = await supabase
      .from("event_form_fields")
      .select("*")
      .eq("event_id", eventId)
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    return data ?? [];
  } catch (error) {
    return [];
  }
}

export async function fetchUpcomingEvents(): Promise<EventInterface[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const { data: events, error } = await supabase
    .from("events")
    .select(EVENT_SELECT)
    .eq("publish_status", "published")
    .or(
      `start_date.gte.${today.toISOString()},end_date.gte.${today.toISOString()}`,
    );

  if (error) {
    console.error("Error fetching upcoming events:", error);
    return [];
  }

  return (events ?? []).map(formatEvent);
}

export const getEventSpeakers = async (
  eventId: string,
): Promise<SpeakerType[]> => {
  try {
    const { data, error } = await supabase
      .from("event_speakers")
      .select(
        `
        *,
        speaker:speakers (
            id,
            name,
            title,
            bio,
            org_name,
            profile_picture,
            created_at,
            organization:featured_startups (
                id,
                name
            )

        )
      )
      `,
      )
      .eq("event_id", eventId);

    if (error) {
      console.error("Error fetching articles by company:", error);
      return [];
    }

    return data as unknown as SpeakerType[];
  } catch (err) {
    console.error("Unexpected error fetching company articles:", err);
    return [];
  }
};

export const getEventCompanies = async (
  eventId: string,
): Promise<PartnerType[]> => {
  try {
    const { data, error } = await supabase
      .from("event_companies")
      .select(
        `
        *,
        company:featured_startups (
            id,
            name,
            logo_url,
            image_ref,
            image:assets!image_ref(id, url),
            created_at,
            website
        )
      )
      `,
      )
      .eq("event_id", eventId);

    if (error) {
      console.error("Error fetching companies by event:", error);
      return [];
    }

    return data as unknown as PartnerType[];
  } catch (err) {
    console.error("Unexpected error fetching event companies:", err);
    return [];
  }
};

export const getCompanyEvents = async (
  companyId: string,
): Promise<CompanyEvent[]> => {
  try {
    const { data, error } = await supabase
      .from("event_companies")
      .select(
        `
        *,
        event:events (
            id,
            title,
            slug,
            start_date
        )
      )
      `,
      )
      .eq("company_id", companyId);

    if (error) {
      console.error("Error fetching companies by event:", error);
      return [];
    }

    return data as unknown as CompanyEvent[];
  } catch (err) {
    console.error("Unexpected error fetching event companies:", err);
    return [];
  }
};

export async function getEventSchedule(eventId: string) {
  const { data, error } = await supabase
    .from("event_schedule")
    .select("*")
    .eq("event_id", eventId)
    .order("session_start", { ascending: true });

  if (error) {
    console.error("Error fetching schedule:", error);
    throw new Error(error.message);
  }

  return data;
}

export async function getEventMetaDetails(eventId: string) {
  if (!eventId) throw new Error("eventId is required");

  try {
    const { data } = await supabase
      .from("event_meta_details")
      .select("*")
      .eq("event_id", eventId)
      .single();

    return data ?? null;
  } catch (error) {
    return null;
  }
}

export async function getEventTickets(eventId: string) {
  if (!eventId) throw new Error("eventId is required");

  try {
    const { data } = await supabase
      .from("event_tickets")
      .select("*")
      .eq("event_id", eventId)
      .eq("is_active", true)
      .order("price", { ascending: true });

    return data ?? [];
  } catch (error) {
    return [];
  }
}

export async function getEventFormFields(eventId: string) {
  if (!eventId) throw new Error("eventId is required");

  try {
    const { data } = await supabase
      .from("event_form_fields")
      .select("*")
      .eq("event_id", eventId)
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    return data ?? [];
  } catch (error) {
    return [];
  }
}

export async function fetchUpcomingEvents(): Promise<EventInterface[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const { data: events, error } = await supabase
    .from("events")
    .select(`*`)
    .eq("publish_status", "published")
    .gte("start_date", today.toISOString());

  if (error) {
    console.error("Error fetching upcoming events:", error);
    throw error;
  }

  const formattedEvents: EventInterface[] = events.map((event: any) => ({
    id: event.id,
    title: event.title,
    slug: event.slug,
    lang: event.lang,
    location: event.location,
    format: event.format,
    seo_description: event.seo_description,
    full_description: event.full_description,
    status: event.status,
    publish_status: event.publish_status,
    created_at: event.created_at,
    updated_at: event.updated_at,
    start_date: event.start_date,
    end_date: event.end_date,
    faqs: event.faqs || [],
    organizer: event.organizer,
    contact_person: event.contact_person,
    speakers: event.event_speakers?.map((s: any) => s.speaker) ?? [],
    partners:
      event.event_companies
        ?.filter((c: any) => c.relationship === "partner")
        .map((c: any) => c.company) ?? [],
    external_link: event.external_link,
    external_link_clicks: event.external_link_clicks || "0",
  }));

  return formattedEvents;
}
