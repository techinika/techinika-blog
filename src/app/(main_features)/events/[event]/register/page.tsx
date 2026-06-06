import EventRegistration from "@/components/pages/events/RegistrationPage";
import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getEventBySlug } from "@/supabase/crud/GET/event";

export const metadata: Metadata = {
  title: "Event Registration | Techinika",
  robots: { index: false },
};

async function page({ params }: { params: Promise<{ event: string }> }) {
  const { event: slug } = await params;

  const event = await getEventBySlug(slug);
  if (!event) notFound();

  return (
    <div>
      <EventRegistration eventSlug={slug} />
    </div>
  );
}

export default page;
