import type { Metadata } from "next";
import OfflinePage from "@/components/pages/OfflinePage";

export const metadata: Metadata = {
  title: "Offline | Techinika",
  robots: { index: false },
};

export default function Page() {
  return <OfflinePage />;
}
