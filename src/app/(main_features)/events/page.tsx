import React from "react";
import type { Metadata } from "next";
import { baseUrl } from "@/lib/utils";
import EventsPage from "@/components/pages/events/EventsPage";

export const metadata: Metadata = {
  title:
    "Discover Tech Events, Webinars and Conferences in Rwanda | Discover, Attend & Connect",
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
  openGraph: {
    title: "Tech Events in Rwanda | Techinika",
    description:
      "Explore all technology events happening in Rwanda — from conferences and workshops to hackathons and tech fairs.",
    url: `${baseUrl}/events`,
    siteName: "Techinika",
    locale: "en_RW",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Tech Events in Rwanda | Techinika",
    description:
      "Find and join Rwanda’s most exciting technology events, hackathons, and conferences — powered by Techinika.",
    creator: "@Techinika",
  },
  alternates: {
    canonical: `${baseUrl}/events`,
  },
};

function page() {
  return (
    <div>
      <EventsPage />
    </div>
  );
}

export default page;
