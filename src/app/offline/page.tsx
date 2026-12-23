import type { Metadata } from "next";
import OfflinePage from "@/components/pages/OfflinePage";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Offline | Techinika",
  robots: { index: false },
};

export default function Page() {
  return <OfflinePage />;
}
