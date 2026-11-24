import type { Metadata } from "next";
import OrganizerScannerPage from "@/components/pages/events/OrganizerScannerPage";
import { sanitizeCompanySettingsRedirect } from "@/lib/organizer-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Organizer Ticket Scanner | Techinika",
  description:
    "Verify attendee QR passes and manage event check-ins in real time.",
  robots: { index: false },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const resolved = await searchParams;
  const safeNext = sanitizeCompanySettingsRedirect(resolved?.next);

  return <OrganizerScannerPage redirectAfterLogin={safeNext} />;
}
