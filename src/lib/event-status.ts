import type { EventStatus } from "@/types/event";

/**
 * Computes live event status ("Upcoming" | "Happening" | "Past") from start_date and end_date.
 * - If now < start_date -> "Upcoming"
 * - If start_date <= now <= end_date -> "Happening"
 * - If now > end_date -> "Past"
 * - If end_date is missing, treats the event as "Happening" from start_date through
 *   end of the start date (or at least +6 hours), then "Past".
 */
export function resolveEventStatus(
  startDate?: string | null,
  endDate?: string | null,
  fallbackStatus: EventStatus = "Upcoming",
  now: Date = new Date(),
): EventStatus {
  if (!startDate) {
    if (fallbackStatus === "Past" || fallbackStatus === "Happening" || fallbackStatus === "Upcoming") {
      return fallbackStatus;
    }
    return "Upcoming";
  }

  const startMs = Date.parse(startDate);
  if (Number.isNaN(startMs)) {
    return fallbackStatus || "Upcoming";
  }

  const nowMs = now.getTime();
  if (nowMs < startMs) {
    return "Upcoming";
  }

  let effectiveEndMs: number;
  if (endDate) {
    const parsedEnd = Date.parse(endDate);
    effectiveEndMs = Number.isNaN(parsedEnd)
      ? startMs + 6 * 60 * 60 * 1000
      : Math.max(startMs, parsedEnd);
  } else {
    // End of that Kigali day (UTC+2) or at least +6 hours from start time
    const kigaliOffsetMs = 2 * 60 * 60 * 1000;
    const localStart = new Date(startMs + kigaliOffsetMs);
    const endOfDayUtcMs =
      Date.UTC(
        localStart.getUTCFullYear(),
        localStart.getUTCMonth(),
        localStart.getUTCDate(),
        23,
        59,
        59,
        999,
      ) - kigaliOffsetMs;
    effectiveEndMs = Math.max(startMs + 6 * 60 * 60 * 1000, endOfDayUtcMs);
  }

  if (nowMs <= effectiveEndMs) {
    return "Happening";
  }

  return "Past";
}
