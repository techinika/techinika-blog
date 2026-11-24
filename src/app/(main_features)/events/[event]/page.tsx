import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Script from "next/script";
import {
  getEventBySlug,
  getEventCompanies,
  getEventSchedule,
  getEventSpeakers,
  getEventTickets,
} from "@/supabase/crud/GET/event";
import { getLatestArticles } from "@/supabase/crud/GET/article";
import { AgendaItem } from "@/types/event";
import { baseUrl, defaultTags, normalizeHttpUrl, serializeJsonLd } from "@/lib/utils";
import SingleEventPage from "@/components/pages/events/OneEventPage";

export const revalidate = 60;

export const dynamicParams = true;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ event: string }>;
}): Promise<Metadata> {
  const { event: slug } = await params;

  const event = await getEventBySlug(slug);

  if (!event) {
    return {
      title: "Event Not Found | Techinika",
      description:
        "The event you are looking for could not be found. Browse other upcoming tech events in Rwanda.",
    };
  }

  const title = `${event.title} | Techinika`;
  const description =
    event?.seo_description ||
    event?.full_description?.replace(/<[^>]*>/g, " ").slice(0, 160).trim() ||
    "Discover more about this event hosted by Techinika.";

  return {
    title,
    description,
    keywords: [
      event?.title,
      event?.location,
      event?.organizer?.name || "Techinika",
      "tech events Rwanda",
      "technology conferences",
      "ICT events Kigali",
      "developer meetups",
      ...defaultTags,
    ],
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      title,
      description,
      url: `${baseUrl}/events/${slug}`,
      siteName: "Techinika",
      locale: "en_RW",
      type: "article",
      publishedTime: event.created_at,
      modifiedTime: event.updated_at,
      images: [{ url: `${baseUrl}/techinika.png`, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${baseUrl}/techinika.png`],
      creator: "@Techinika",
    },
    alternates: {
      canonical: `${baseUrl}/events/${slug}`,
    },
  };
}

async function page({ params }: { params: Promise<{ event: string }> }) {
  const { event: slug } = await params;

  const event = await getEventBySlug(slug);

  if (!event) {
    notFound();
  }

  const [speakerData, partners, scheduleData, latestArticles, tickets] =
    await Promise.all([
      getEventSpeakers(event.id),
      getEventCompanies(event.id),
      getEventSchedule(event.id),
      getLatestArticles(),
      getEventTickets(event.id),
    ]);

  const agenda: AgendaItem[] = scheduleData ?? [];
  const speakers = speakerData?.map((s) => s.speaker).filter(Boolean) ?? [];

  const virtualLocationUrl =
    event.external_link === "register"
      ? `${baseUrl}/events/${slug}/register`
      : normalizeHttpUrl(event.external_link) || `${baseUrl}/events/${slug}`;

  const schema = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description:
      event.seo_description ||
      event.full_description?.replace(/<[^>]*>/g, " ").slice(0, 200).trim(),
    startDate: event.start_date,
    ...(event.end_date ? { endDate: event.end_date } : {}),
    location:
      event.format === "Webinar"
        ? { "@type": "VirtualLocation", url: virtualLocationUrl }
        : { "@type": "Place", name: event.location },
    ...(event.organizer
      ? {
          organizer: {
            "@type": "Organization",
            name: event.organizer.name,
            ...(normalizeHttpUrl(event.organizer.website)
              ? { url: normalizeHttpUrl(event.organizer.website) }
              : {}),
          },
        }
      : {}),
    ...(speakers.length > 0
      ? {
          performer: speakers.map((s) => ({
            "@type": "Person",
            name: s.name,
          })),
        }
      : {}),
    eventAttendanceMode:
      event.format === "Webinar"
        ? "https://schema.org/OnlineEventAttendanceMode"
        : "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    url: `${baseUrl}/events/${slug}`,
  };

  return (
    <div>
      <Script
        id="event-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
      />
      <SingleEventPage
        event={event}
        speakers={speakers}
        partners={partners}
        agenda={agenda}
        latestArticles={latestArticles ?? []}
        tickets={tickets ?? []}
      />
    </div>
  );
}

export default page;
