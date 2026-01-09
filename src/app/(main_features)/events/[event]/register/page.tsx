import EventRegistration from "@/components/pages/events/RegistrationPage";
import React from "react";

async function page({ params }: { params: Promise<{ event: string }> }) {
  const { event } = await params;

  return (
    <div>
      <EventRegistration eventSlug={event} />
    </div>
  );
}

export default page;
