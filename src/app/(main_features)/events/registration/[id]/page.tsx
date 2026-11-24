import React from "react";
import type { Metadata } from "next";
import RegistrationPassPage from "@/components/pages/events/RegistrationPassPage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Event Ticket Pass | Techinika",
  robots: { index: false },
};

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { id } = await params;
  const { token } = await searchParams;

  return <RegistrationPassPage registrationId={id} initialToken={token} />;
}
