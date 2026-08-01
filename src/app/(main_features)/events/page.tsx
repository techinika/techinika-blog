import React from "react";
import type { Metadata } from "next";
import { baseUrl } from "@/lib/utils";
import EventsPage from "@/components/pages/events/EventsPage";
import { fetchUpcomingEvents } from "@/supabase/crud/GET/event";
import { getLatestArticles } from "@/supabase/crud/GET/article";

export const metadata: Metadata = {
  title: "Tech Events in Rwanda and Africa | Techinika",
  description:
    "Stay updated with all upcoming technology events, conferences, and meetups in Rwanda. Discover opportunities to learn, network, and showcase innovations.",
  keywords: [
    "Rwanda tech events",
    "technology conferences Rwanda",
    "developer meetups",
    "ICT events Kigali",
    "Techinika events",
    "hackathons Rwanda",
    "global tech events",
  ],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Tech Events in Rwanda and Africa | Techinika",
    description:
      "Explore all technology events happening in Rwanda — from conferences and workshops to hackathons and tech fairs.",
    url: `${baseUrl}/events`,
    siteName: "Techinika",
    locale: "en_RW",
    type: "website",
    images: [{ url: `${baseUrl}/techinika.png`, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tech Events in Rwanda and Africa | Techinika",
    description:
      "Find and join Rwanda's most exciting technology events, hackathons, and conferences — powered by Techinika.",
    images: [`${baseUrl}/techinika.png`],
    creator: "@Techinika",
  },
  alternates: {
    canonical: `${baseUrl}/events`,
  },
};

async function getEventsData() {
  const [events, latestArticles] = await Promise.all([
    fetchUpcomingEvents(),
    getLatestArticles(),
  ]);

  return {
    events,
    latestArticles: latestArticles ?? [],
  };
}

async function page() {
  const { events, latestArticles } = await getEventsData();

  return (
    <div>
      <EventsPage
        initialEvents={events}
        initialLatestArticles={latestArticles}
        showPastInitially={false}
      />
    </div>
  );
}

export default page;

export const revalidate = 3600;
