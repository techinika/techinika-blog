import { Author } from "@/types/users";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const generateSlug = (name: string) => {
  if (!name) return "";
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
};

export const decodeSlug = (slug: string): string => {
  if (!slug) return "";

  const result = slug.replace(/-/g, " ");

  return result;
};

export function slugToName(slug: string) {
  return slug.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

export const formatDate = (date: Date) => {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

export const formatTime = (date: Date) => {
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const defaultTags = [
  "tech",
  "technology",
  "tech news",
  "latest technology",
  "emerging tech trends",
  "tech innovations",
  "future technology",
  "AI trends",
  "news",
  "techinika",
  "technology",
  "startups",
  "innovation",
  "tech blog",
  "coding",
  "software development",
  "emerging tech trends",
  "future technology",
  "AI trends 2025",
  "blockchain innovation",
  "cloud computing trends",
  "global digital transformation",
  "quantum computing updates",
  "5G and beyond",
  "green technology",
  "future of work tech",
  "latest tech news",
  "breaking technology news",
  "global IT news",
  "big tech updates",
  "technology industry news",
  "cybersecurity news",
  "space technology news",
  "tech company acquisitions",
  "tech policy news",
  "software release updates",
  "global startups",
  "startup funding news",
  "tech founders stories",
  "startup tips and tricks",
  "venture capital trends",
  "tech accelerator programs",
  "scaling a tech startup",
  "startup pitch tips",
  "bootstrapping strategies",
  "startup tech stack",
  "DIY electronics projects",
  "Raspberry Pi projects",
  "Arduino tutorials",
  "3D printing guides",
  "build your own PC",
  "home automation DIY",
  "robotics for beginners",
  "coding projects for beginners",
  "IoT DIY ideas",
  "tech repair guides",
  "productivity tech tips",
  "cybersecurity best practices",
  "remote work tools",
  "digital privacy tips",
  "computer performance hacks",
  "smartphone optimization tips",
  "cloud storage tips",
  "password management tools",
  "online safety tips",
  "tech troubleshooting guides",
  "latest smartphones 2025",
  "best laptops for developers",
  "gaming accessories reviews",
  "wearable technology reviews",
  "smart home devices 2025",
  "drones buying guide",
  "VR headset reviews",
  "budget tech gadgets",
  "best noise-cancelling headphones",
  "tech unboxing videos",
  "best productivity apps",
  "AI-powered tools",
  "mobile app reviews",
  "design software tips",
  "coding software reviews",
  "free developer tools",
  "app security tips",
  "business software reviews",
  "cloud-based apps",
  "open-source software news",
  "learning to code",
  "AI career paths",
  "tech jobs in demand",
  "becoming a software developer",
  "data science careers",
  "cybersecurity careers",
  "remote tech jobs",
  "top programming languages 2025",
  "free coding resources",
  "IT certification tips",
  "metaverse technology",
  "autonomous vehicles",
  "AI in healthcare",
  "smart city innovations",
  "space exploration tech",
  "augmented reality in education",
  "wearable medical devices",
  "robotics in manufacturing",
  "nanotechnology breakthroughs",
  "AI ethics and regulations",
  "tech myths debunked",
  "best tech podcasts",
  "women in technology",
  "diversity in tech",
  "open-source contributions",
  "e-waste recycling tips",
  "tech conferences 2025",
  "remote collaboration tools",
  "tech influencer trends",
  "future of social media",
];

export const googleAdsenseId = "ca-pub-1268572467254702";

export const isExpired = (expiryDate: Date): boolean =>
  expiryDate.getTime() < Date.now();

const DEFAULT_BASE_URL = "https://techinika.com";

function normalizeBaseUrl(value: string | undefined): string {
  const candidate = (value || DEFAULT_BASE_URL).replace(/\/+$/, "");
  if (/localhost|127\.0\.0\.1|\.local(\b|$)/.test(candidate)) {
    return DEFAULT_BASE_URL;
  }
  return candidate;
}

export const baseUrl = normalizeBaseUrl(process.env.NEXT_PUBLIC_BASE_URL);
