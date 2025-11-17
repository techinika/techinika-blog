import { PackageGroup } from "@/types/about";
import { Briefcase, Camera, FileText, Settings } from "lucide-react";

export const PACKAGE_GROUPS: PackageGroup[] = [
  {
    name: "Sponsored Content",
    icon: FileText,
    color: "text-primary",
    packages: [
      {
        id: "SC-B",
        title: "Sponsored Article (Basic)",
        price: "85,000 RWF",
        description:
          "A focused single-language article promoting your technology.",
        features: [
          "350–450 word article",
          "1 revision",
          "English OR Kinyarwanda",
          "Social media share",
        ],
      },
      {
        id: "SC-P",
        title: "Sponsored Article (Premium – Bilingual)",
        price: "120,000 RWF",
        description:
          "Maximum exposure with bilingual content and priority placement.",
        features: [
          "Bilingual publication (EN + RW)",
          "Priority homepage placement",
          "2 revisions",
          "Shared on all platforms + WhatsApp",
          "Thumbnail & visuals included",
        ],
      },
    ],
  },
  {
    name: "Event Coverage",
    icon: Camera,
    color: "text-emerald-600",
    packages: [
      {
        id: "EC-B",
        title: "Basic Event Coverage",
        price: "150,000 RWF",
        description:
          "Simple package for smaller meetups, quick launches, or short sessions.",
        features: [
          "Pre-event announcement",
          "On-site attendance (1–2 hours)",
          "Event recap article",
          "Up to 10 mobile-quality photos",
        ],
      },
      {
        id: "EC-S",
        title: "Standard Event Media Package",
        price: "250,000 RWF",
        description:
          "Full reporting and professional photography for workshops and hackathons.",
        features: [
          "Full on-site reporting (up to 4 hours)",
          "Professional photography (up to 40 edited photos)",
          "Detailed recap article",
          "Social media highlights",
        ],
      },
      {
        id: "EC-P",
        title: "Premium Event Coverage + Video",
        price: "400,000 RWF",
        description:
          "Our top-tier package for major conferences, expos, and large events.",
        features: [
          "Full-day coverage (up to 6 hrs)",
          "Short highlight video (30–45 sec)",
          "50+ edited photos",
          "Social media campaign (4–6 posts)",
        ],
      },
    ],
  },
  {
    name: "Corporate & Technical Writing",
    icon: Briefcase,
    color: "text-amber-600",
    packages: [
      {
        id: "CW-I",
        title: "Founder/CEO Interview Article",
        price: "120,000 RWF",
        description:
          "Elevate your leadership with a professional, bilingual interview feature.",
        features: [
          "Interview (virtual or physical)",
          "Professional write-up",
          "Bilingual publication",
          "Social media promotion",
        ],
      },
      {
        id: "CW-L",
        title: "Corporate Launch Announcement",
        price: "100,000 RWF",
        description:
          "Announce a new product or project across all our channels.",
        features: [
          "Includes media-quality visuals",
          "Shared on all platforms",
          "Product/project focus",
        ],
      },
      {
        id: "CW-T",
        title: "Technical Documentation",
        price: "150,000 – 300,000 RWF",
        description:
          "Clear, concise, and accurate documentation (manuals, guides, whitepapers).",
        features: [
          "450–600 words per article",
          "Expert positioning",
          "Research-backed writing",
        ],
      },
    ],
  },
  {
    name: "Other Services",
    icon: Settings,
    color: "text-sky-600",
    packages: [
      {
        id: "OS-N",
        title: "Newsletter Sponsored Slot",
        price: "50,000 RWF / edition",
        description:
          "Featured banner or section in our highly-engaged weekly newsletter.",
        features: [
          "Featured banner/section",
          "Sent to all subscribers",
          "High-impact placement",
        ],
      },
      {
        id: "OS-A",
        title: "Photography Add-on",
        price: "+100,000 RWF",
        description: "30 edited photos, delivered same or next day.",
        features: [
          "30 professionally edited photos",
          "Fast delivery (same/next day)",
          "Great for events or product shoots",
        ],
      },
    ],
  },
];
