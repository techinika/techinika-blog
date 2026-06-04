import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getEventBySlug,
  getEventCompanies,
  getEventSchedule,
  getEventSpeakers,
} from "@/supabase/crud/GET/event";
import { getLatestArticles } from "@/supabase/crud/GET/article";
import { AgendaItem, EventInterface } from "@/types/event";
import { baseUrl, defaultTags } from "@/lib/utils";
import SingleEventPage from "@/components/pages/events/OneEventPage";

export const dynamicParams = true;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ event: string }>;
}): Promise<Metadata> {
  const { event: slug } = await params;

  const event: EventInterface = await getEventBySlug(slug);

  if (!event) {
    return {
      title: "Event Not Found | Techinika",
      description:
        "The event you are looking for could not be found. Browse other upcoming tech events in Rwanda.",
    };
  }

  return {
    title: `${event.title} | Techinika`,
    description:
      event?.seo_description ||
      event?.full_description ||
      "Discover more about this event hosted by Techinika.",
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
    openGraph: {
      title: `${event.title} | Techinika`,
      description:
        event?.seo_description ||
        `Join ${event?.title} and connect with innovators, entrepreneurs, and developers.`,
      url: `${baseUrl}/events/${slug}`,
      siteName: "Techinika",
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: `${event.title} | Techinika`,
      description:
        event?.seo_description ||
        `Learn more about ${event?.title}, one of Rwanda's most exciting tech events.`,
      creator: "@Techinika",
    },
    alternates: {
      canonical: `https://techinika.com/events/${slug}`,
    },
  };
}

async function page({ params }: { params: Promise<{ event: string }> }) {
  const { event: slug } = await params;

  const event = await getEventBySlug(slug);

  if (!event) {
    notFound();
  }

  const [speakerData, partners, latestArticles] = await Promise.all([
    getEventSpeakers(event.id),
    getEventCompanies(event.id),
    getLatestArticles(),
  ]);

  let agenda: AgendaItem[] = [];
  try {
    agenda = (await getEventSchedule(event.id)) ?? [];
  } catch {
    console.error("Failed to fetch event schedule");
  }

  const speakers = speakerData?.map((s) => s.speaker) ?? [];

  return (
    <div>
      <SingleEventPage
        event={event}
        speakers={speakers}
        partners={partners}
        agenda={agenda}
        latestArticles={latestArticles}
      />
    </div>
  );
}

export default page;
