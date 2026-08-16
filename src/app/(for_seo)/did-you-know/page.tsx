import DidYouKnowPage from "@/components/pages/did-you-know/DidYouKnowPage";
import { baseUrl } from "@/lib/utils";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Did You Know? | Techinika",
  description:
    "Discover fascinating tech facts, historical milestones, and surprising insights from the world of technology.",
  keywords: [
    "Did you know",
    "Tech facts",
    "Technology trivia",
    "Techinika",
    "Interesting facts",
  ],
  alternates: {
    canonical: `${baseUrl}/did-you-know`,
  },
  openGraph: {
    title: "Did You Know? | Techinika",
    description:
      "A curated collection of fascinating tech trivia, historical milestones, and surprising insights.",
    url: `${baseUrl}/did-you-know`,
    siteName: "Techinika",
    locale: "en_RW",
    type: "website",
    images: [{ url: `${baseUrl}/techinika.png`, width: 1200, height: 630 }],
  },
};

function page() {
  return (
    <div>
      <DidYouKnowPage />
    </div>
  );
}

export default page;
