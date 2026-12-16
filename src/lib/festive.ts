export type FestiveOccasionId =
  | "festive-leadup"
  | "christmas"
  | "new-year-eve"
  | "new-year"
  | "anniversary-leadup"
  | "anniversary";

export type FestiveAnimationType =
  | "none"
  | "snow"
  | "fireworks"
  | "confetti"
  | "sparkles";

export interface FestiveOccasion {
  id: FestiveOccasionId;
  year: number;
  storageKey: string;
  noticeTitle: string;
  noticeSubtitle: string;
  modalKicker: string;
  modalTitle: string;
  modalBody: string;
  highlightLine: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  animation: FestiveAnimationType;
  accentTone: "emerald" | "blue" | "amber" | "indigo";
  isMajorDay: boolean;
}

export interface KigaliDateParts {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
}

export const TECHINIKA_LAUNCH_YEAR = 2025;
export const TECHINIKA_LAUNCH_MONTH = 8;
export const TECHINIKA_LAUNCH_DAY = 31;

export function formatOrdinal(n: number): string {
  const abs = Math.abs(Math.trunc(n));
  const mod100 = abs % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${abs}th`;
  switch (abs % 10) {
    case 1:
      return `${abs}st`;
    case 2:
      return `${abs}nd`;
    case 3:
      return `${abs}rd`;
    default:
      return `${abs}th`;
  }
}

export function getKigaliDateParts(date: Date = new Date()): KigaliDateParts {
  try {
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Kigali",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    const parts = formatter.formatToParts(date);
    const year = Number(parts.find((p) => p.type === "year")?.value);
    const month = Number(parts.find((p) => p.type === "month")?.value);
    const day = Number(parts.find((p) => p.type === "day")?.value);
    if (
      Number.isFinite(year) &&
      Number.isFinite(month) &&
      Number.isFinite(day)
    ) {
      return { year, month, day };
    }
  } catch {
    // Fallback to UTC+2 offset if Intl timeZone data is unavailable
  }
  const shifted = new Date(date.getTime() + 2 * 60 * 60 * 1000);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
  };
}

function buildOccasion(
  id: FestiveOccasionId,
  parts: KigaliDateParts,
): FestiveOccasion {
  const { year, month, day } = parts;

  switch (id) {
    case "christmas": {
      const dayLabel =
        month === 12 && day === 24
          ? "Christmas Eve"
          : month === 12 && day === 26
            ? "Festive Holidays"
            : "Christmas Day";
      return {
        id: "christmas",
        year,
        storageKey: `christmas_${year}`,
        noticeTitle: `Merry Christmas from Techinika`,
        noticeSubtitle: `${dayLabel} · Wishing Rwanda & Africa’s builders a joyful holiday`,
        modalKicker: `Season’s Greetings · Dec ${day}, ${year}`,
        modalTitle: `Merry Christmas & Happy Holidays`,
        modalBody:
          "Thank you for reading, building, and sharing stories with Techinika all year long. We wish you, your family, and your team warmth, rest, and inspiration this Christmas.",
        highlightLine:
          "Independent journalism and ecosystem stories for Rwanda’s tech community.",
        ctaLabel: "Read Latest Stories",
        ctaHref: "/categories/news",
        secondaryCtaLabel: "Explore Events",
        secondaryCtaHref: "/events",
        animation: "snow",
        accentTone: "emerald",
        isMajorDay: true,
      };
    }

    case "festive-leadup": {
      const daysToChristmas = Math.max(1, 25 - day);
      return {
        id: "festive-leadup",
        year,
        storageKey: `festive_leadup_${year}`,
        noticeTitle: "Festive Season Greetings",
        noticeSubtitle: `${daysToChristmas} ${daysToChristmas === 1 ? "day" : "days"} until Christmas · Year-end coverage on Techinika`,
        modalKicker: `Festive Countdown · December ${year}`,
        modalTitle: "Warm Wishes Ahead of the Holidays",
        modalBody: `We’re ${daysToChristmas} ${daysToChristmas === 1 ? "day" : "days"} away from Christmas. Catch up on this year’s standout startup launches, events, and tech insights across Rwanda before the year wraps up.`,
        highlightLine: `Holiday programming runs automatically through New Year ${year + 1}.`,
        ctaLabel: "Browse Startups",
        ctaHref: "/companies",
        secondaryCtaLabel: "Top News",
        secondaryCtaHref: "/categories/news",
        animation: "sparkles",
        accentTone: "emerald",
        isMajorDay: false,
      };
    }

    case "new-year-eve": {
      const targetYear = year + 1;
      const daysLeft = Math.max(1, 32 - day);
      const isEve = day === 31;
      return {
        id: "new-year-eve",
        year,
        storageKey: `new_year_eve_${year}`,
        noticeTitle: isEve
          ? `New Year’s Eve · Counting Down to ${targetYear}`
          : `${daysLeft} Days Until ${targetYear}`,
        noticeSubtitle: isEve
          ? `Welcome ${targetYear} with Rwanda’s tech community`
          : `Wrapping up ${year} across startups, talent, and innovation`,
        modalKicker: `Year-End Reflection · Dec ${day}, ${year}`,
        modalTitle: isEve
          ? `Ready to Welcome ${targetYear}`
          : `${daysLeft} Days Left in ${year}`,
        modalBody: `Thank you for being part of Techinika throughout ${year}. Here’s to bold founders, engineers, and breakthroughs heading into ${targetYear}.`,
        highlightLine: `Stay tuned for upcoming ${targetYear} tech events and opportunities.`,
        ctaLabel: `Explore ${targetYear} Opportunities`,
        ctaHref: "/opportunities",
        secondaryCtaLabel: "About Techinika",
        secondaryCtaHref: "/about",
        animation: isEve ? "sparkles" : "none",
        accentTone: "amber",
        isMajorDay: isEve,
      };
    }

    case "new-year": {
      return {
        id: "new-year",
        year,
        storageKey: `new_year_${year}`,
        noticeTitle: `Happy New Year ${year}`,
        noticeSubtitle: `Celebrating a fresh chapter for technology & startups in ${year}`,
        modalKicker: `New Beginnings · Jan ${day}, ${year}`,
        modalTitle: `Happy New Year ${year}!`,
        modalBody: `Wishing every founder, developer, creator, and reader a bold and prosperous ${year}. Techinika will keep covering the people and products shaping Africa’s digital future.`,
        highlightLine: `Discover upcoming ${year} events, jobs, and startup stories.`,
        ctaLabel: "Explore Opportunities",
        ctaHref: "/opportunities",
        secondaryCtaLabel: "Upcoming Events",
        secondaryCtaHref: "/events",
        animation: "fireworks",
        accentTone: "indigo",
        isMajorDay: true,
      };
    }

    case "anniversary-leadup": {
      const years = Math.max(1, year - TECHINIKA_LAUNCH_YEAR);
      const ordinal = formatOrdinal(years);
      const daysLeft = Math.max(1, 31 - day);
      return {
        id: "anniversary-leadup",
        year,
        storageKey: `anniversary_leadup_${year}`,
        noticeTitle: `Techinika Turns ${years} on Aug 31`,
        noticeSubtitle: `${daysLeft} ${daysLeft === 1 ? "day" : "days"} to our ${ordinal} Launch Anniversary`,
        modalKicker: `Since August 31, 2025 · Countdown`,
        modalTitle: `Approaching Our ${ordinal} Anniversary`,
        modalBody: `Techinika News launched on August 31, 2025 to amplify Rwanda’s technology and startup ecosystem. Join us on August 31 as we celebrate ${years} ${years === 1 ? "year" : "years"} of independent reporting.`,
        highlightLine: `Launched August 31, 2025 · ${years} ${years === 1 ? "Year" : "Years"} Strong`,
        ctaLabel: "Our Story",
        ctaHref: "/about",
        secondaryCtaLabel: "Read Latest News",
        secondaryCtaHref: "/categories/news",
        animation: "none",
        accentTone: "blue",
        isMajorDay: false,
      };
    }

    case "anniversary": {
      const years = Math.max(0, year - TECHINIKA_LAUNCH_YEAR);
      const ordinal = years > 0 ? formatOrdinal(years) : "Launch";
      const yearsText =
        years <= 0
          ? "Launch Day"
          : `${years} ${years === 1 ? "Year" : "Years"} of Techinika News`;
      return {
        id: "anniversary",
        year,
        storageKey: `anniversary_${year}`,
        noticeTitle:
          years > 0
            ? `Happy ${ordinal} Anniversary, Techinika!`
            : "Techinika News Launch Day",
        noticeSubtitle: `Launched Aug 31, 2025 · Celebrating ${yearsText}`,
        modalKicker: `Launch Anniversary · August 31, ${year}`,
        modalTitle:
          years > 0
            ? `Celebrating ${ordinal} Anniversary of Techinika News`
            : "Welcome to Techinika News Launch Day",
        modalBody:
          years > 0
            ? `On August 31, 2025, Techinika News set out to chronicle Rwanda’s builders, startups, and technology ecosystem. ${years} ${years === 1 ? "year" : "years"} later, thank you to every reader, writer, founder, and partner who made this journey possible.`
            : "Today marks the launch of Techinika News — a Rwandan voice for technology, startups, and innovation.",
        highlightLine: `Founded August 31, 2025 · Kigali, Rwanda`,
        ctaLabel: "Read Our Story",
        ctaHref: "/about",
        secondaryCtaLabel: "Explore Startups",
        secondaryCtaHref: "/companies",
        animation: "confetti",
        accentTone: "blue",
        isMajorDay: true,
      };
    }
  }
}

const VALID_PREVIEWS = new Set<FestiveOccasionId>([
  "festive-leadup",
  "christmas",
  "new-year-eve",
  "new-year",
  "anniversary-leadup",
  "anniversary",
]);

export function getFestiveOccasion(
  date: Date = new Date(),
  previewId?: string | null,
): FestiveOccasion | null {
  const parts = getKigaliDateParts(date);

  if (previewId && VALID_PREVIEWS.has(previewId as FestiveOccasionId)) {
    const id = previewId as FestiveOccasionId;
    const simulatedParts: KigaliDateParts =
      id === "christmas"
        ? { year: parts.year, month: 12, day: 25 }
        : id === "festive-leadup"
          ? { year: parts.year, month: 12, day: 18 }
          : id === "new-year-eve"
            ? { year: parts.year, month: 12, day: 31 }
            : id === "new-year"
              ? { year: parts.year, month: 1, day: 1 }
              : id === "anniversary-leadup"
                ? { year: Math.max(parts.year, 2026), month: 8, day: 29 }
                : { year: Math.max(parts.year, 2026), month: 8, day: 31 };
    return buildOccasion(id, simulatedParts);
  }

  const { year, month, day } = parts;

  // 1. Techinika News launch & annual anniversary (31/08/2025 onwards)
  if (year >= TECHINIKA_LAUNCH_YEAR && month === TECHINIKA_LAUNCH_MONTH) {
    if (day === TECHINIKA_LAUNCH_DAY) {
      return buildOccasion("anniversary", parts);
    }
    if (year > TECHINIKA_LAUNCH_YEAR && day >= 29 && day <= 30) {
      return buildOccasion("anniversary-leadup", parts);
    }
  }

  // 2. New Year celebration (Jan 1 - Jan 3)
  if (month === 1 && day >= 1 && day <= 3) {
    return buildOccasion("new-year", parts);
  }

  // 3. December festive season
  if (month === 12) {
    if (day >= 24 && day <= 26) {
      return buildOccasion("christmas", parts);
    }
    if (day >= 27 && day <= 31) {
      return buildOccasion("new-year-eve", parts);
    }
    if (day >= 15 && day <= 23) {
      return buildOccasion("festive-leadup", parts);
    }
  }

  return null;
}
