import type { Metadata } from "next";
import MyTicketsPage from "@/components/pages/events/MyTicketsPage";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "My Saved Event Tickets | Techinika",
  description:
    "Access your previously registered Techinika event passes, QR codes, and downloadable PDF receipts offline.",
  robots: { index: false },
};

export default function Page() {
  return <MyTicketsPage />;
}
