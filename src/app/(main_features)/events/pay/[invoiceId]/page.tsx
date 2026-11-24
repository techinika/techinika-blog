import React from "react";
import type { Metadata } from "next";
import EventPaymentPage from "@/components/pages/events/EventPaymentPage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Event Ticket Checkout | Techinika",
  robots: { index: false },
};

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ invoiceId: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { invoiceId } = await params;
  const { token } = await searchParams;

  return <EventPaymentPage invoiceId={invoiceId} initialToken={token} />;
}
