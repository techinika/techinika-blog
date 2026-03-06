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
  openGraph: {
    title: "Did You Know? | Techinika",
    description:
      "A curated collection of fascinating tech trivia, historical milestones, and surprising insights.",
    url: `${baseUrl}/did-you-know`,
    siteName: "Techinika",
    type: "website",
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
