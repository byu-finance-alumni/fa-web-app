/**
 * Engagement history chips (fa-web-api #715).
 *
 * The API derives `profile.engagement_history` at read time from the alum's
 * interactions (one chip per interaction TYPE) and event attendance (one chip
 * per event, "NetTrek NYC 2026"). Nothing is typed in separately, and deleting
 * the interaction or attendance removes the chip. These helpers only turn an
 * item into what the chip shows: its key and its hover text (the dates).
 */
import type { Schema } from "@/types/api";

export type EngagementHistoryItem = Schema<"EngagementHistoryItem">;

/** "2026-03-12" -> "Mar 12, 2026". The API sends calendar days (already the
 *  Mountain-time day for interactions), so they are formatted in UTC to stop a
 *  negative-offset browser or server from showing the day before. */
export function formatEngagementDay(day: string): string {
  const d = new Date(`${day}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return day;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

/** Hover text for a chip: every date, newest first, comma-separated. An
 *  interaction logged without a date (or an undated event) has none. */
export function engagementChipTitle(item: EngagementHistoryItem): string {
  if (!item.dates.length) return "No date on file";
  return item.dates.map(formatEngagementDay).join(", ");
}

/** Stable React key: an interaction type and an event can share a label. */
export function engagementChipKey(item: EngagementHistoryItem): string {
  return `${item.kind}:${item.label}`;
}
