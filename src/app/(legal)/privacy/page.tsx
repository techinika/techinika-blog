import PrivacyPolicyPage from "@/components/pages/legal/PrivacyPage";
import { baseUrl } from "@/lib/utils";

export const revalidate = 86400;

export const metadata = {
  title: "Privacy Policy | Techinika",
  description:
    "Read Techinika's comprehensive Privacy Policy to understand how we collect, use, protect, and handle your personal information and data.",
  keywords: [
    "privacy policy",
    "data security",
    "data collection",
    "Techinika privacy",
    "user rights",
  ],

  alternates: {
    canonical: `${baseUrl}/privacy`,
  },

  openGraph: {
    title: "Privacy Policy | Techinika",
    description:
      "Your privacy is our priority. Review the full details of Techinika's data protection measures and your rights as a user.",
    url: `${baseUrl}/privacy`,
    siteName: "Techinika",
    locale: "en_US",
    type: "website",
  },

  twitter: {
    card: "summary_large_image", 
    title: "Techinika Privacy Policy",
    description:
      "Learn how Techinika ensures your data security and respects your privacy rights.",
  },
};

function page() {
  return (
    <div>
      <PrivacyPolicyPage />
    </div>
  );
}

export default page;
