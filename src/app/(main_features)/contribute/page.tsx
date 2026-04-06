import SubmitPage from "@/components/pages/ContributePage";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contribute an Article | Techinika",
  description: "Share your technology stories, insights, and expertise with the Techinika community. Submit your article for review.",
  alternates: {
    canonical: "https://techinika.com/contribute",
  },
  openGraph: {
    title: "Contribute an Article | Techinika",
    description: "Share your technology stories with the Techinika community.",
    url: "https://techinika.com/contribute",
    type: "website",
  },
};

export default function page() {
  return <SubmitPage />;
}
