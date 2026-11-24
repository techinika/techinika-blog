import EventRegistration from "@/components/pages/events/RegistrationPage";
import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getEventBySlug,
  getEventFormFields,
  getEventMetaDetails,
  getEventTickets,
} from "@/supabase/crud/GET/event";
import { getEventAdminClient } from "@/lib/event-service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Event Registration | Techinika",
  robots: { index: false },
};

async function page({ params }: { params: Promise<{ event: string }> }) {
  const { event: slug } = await params;

  const event = await getEventBySlug(slug);
  if (!event) notFound();

  const [details, rawTickets, fields] = await Promise.all([
    getEventMetaDetails(event.id),
    getEventTickets(event.id),
    getEventFormFields(event.id),
  ]);

  let activeRegistrationCount = Number(details?.registrations_count || 0);
  const ticketUsage = new Map<string, number>();

  const admin = getEventAdminClient();
  if (admin) {
    const { data: activeRegs } = await admin
      .from("event_registrations")
      .select("ticket_id")
      .eq("event_id", event.id)
      .neq("status", "cancelled");

    if (Array.isArray(activeRegs)) {
      activeRegistrationCount = activeRegs.length;
      for (const row of activeRegs) {
        if (row.ticket_id) {
          ticketUsage.set(
            row.ticket_id,
            (ticketUsage.get(row.ticket_id) || 0) + 1,
          );
        }
      }
    }
  }

  const nowMs = Date.now();
  const tickets = (rawTickets ?? []).map((t: any) => {
    const totalLimit = Number(t.quantity ?? t.max_quantity ?? 0);
    const used = ticketUsage.get(t.id) || 0;
    const remaining = totalLimit > 0 ? Math.max(0, totalLimit - used) : null;
    const outsideSalesWindow =
      (t.sales_start && Date.parse(t.sales_start) > nowMs) ||
      (t.sales_end && Date.parse(t.sales_end) < nowMs);
    const isSoldOut =
      Boolean(outsideSalesWindow) || (remaining !== null && remaining <= 0);

    return {
      ...t,
      remaining,
      is_sold_out: isSoldOut,
    };
  });

  return (
    <EventRegistration
      eventSlug={slug}
      initialEvent={event}
      initialDetails={details}
      initialTickets={tickets}
      initialFormFields={fields}
      initialRegistrationCount={activeRegistrationCount}
    />
  );
}

export default page;
