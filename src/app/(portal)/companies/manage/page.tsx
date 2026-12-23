import type { Metadata } from "next";
import CompanyManageDashboard from "@/components/pages/companies/manage/CompanyManageDashboard";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Company Management | Techinika",
  description:
    "Claim and manage your verified company profile, events, tickets, QR check-in, and opportunities on Techinika.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CompanyManagementPage() {
  return <CompanyManageDashboard />;
}
