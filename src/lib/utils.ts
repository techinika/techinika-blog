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
  "startups",
  "innovation",
  "tech blog",
  "coding",
  "software development",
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

export function normalizeHttpUrl(value?: string | null): string | null {
  if (!value || typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed === "#" || trimmed.startsWith("/")) return null;

  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : /^[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(trimmed)
      ? `https://${trimmed}`
      : trimmed;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function parseSafeDate(value?: string | Date | null): Date | null {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  const str = String(value).trim();
  if (!str) return null;
  // Parse pure YYYY-MM-DD as local midnight to prevent UTC timezone day-shift
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    const [y, m, d] = str.split("-").map(Number);
    const localDate = new Date(y, m - 1, d);
    return Number.isNaN(localDate.getTime()) ? null : localDate;
  }
  const parsed = new Date(str);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function safeFormatDate(
  value?: string | Date | null,
  options: Intl.DateTimeFormatOptions = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  },
  fallback = "TBA",
): string {
  const date = parseSafeDate(value);
  if (!date) return fallback;
  return date.toLocaleDateString("en-US", options);
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function isCompanyDiscontinued(
  company?: { is_active?: boolean | null } | null,
): boolean {
  return company?.is_active === false;
}

export function getArticleEffectiveDate(
  article?: { published_at?: string | null; created_at?: string | null } | null,
): string | null {
  return article?.published_at || article?.created_at || null;
}

export function sortArticlesByPublishedDate<
  T extends { published_at?: string | null; created_at?: string | null },
>(articles: T[]): T[] {
  return [...articles].sort((a, b) => {
    const timeA = parseSafeDate(getArticleEffectiveDate(a))?.getTime() ?? 0;
    const timeB = parseSafeDate(getArticleEffectiveDate(b))?.getTime() ?? 0;
    return timeB - timeA;
  });
}

export const baseUrl = normalizeBaseUrl(process.env.NEXT_PUBLIC_BASE_URL);
