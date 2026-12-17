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

/* ------------------------------------------- custom engagements (api#744) -- */

/**
 * A custom engagement: a label staff typed in ("Case competition host") plus
 * the month and year it happened. The API sends them flat as
 * `profile.custom_engagements` (newest first, `can_delete` resolved for the
 * viewer); the helpers below turn them into chips for the same row.
 */
export type CustomEngagement = Schema<"CustomEngagementRead">;

/** One custom chip: every engagement that shares a label. */
export type CustomEngagementChip = {
  /** The label as shown: the newest entry's spelling. */
  label: string;
  /** Stable React key, never equal to an interaction or event chip's key. */
  key: string;
  /** Every engagement behind the chip, newest first. */
  entries: CustomEngagement[];
};

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

/** Full month names for the Add engagement picker, January first. */
export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

/** 3, 2026 -> "Mar 2026". An out-of-range month falls back to the year. */
export function formatEngagementMonth(month: number, year: number): string {
  const name = MONTHS[month - 1];
  return name ? `${name} ${year}` : String(year);
}

/** What makes two labels the same chip: case and spacing are ignored, the
 *  same rule the API uses to collapse interaction types. */
function labelKey(label: string): string {
  return label.trim().replace(/\s+/g, " ").toLowerCase();
}

function newestFirst(a: CustomEngagement, b: CustomEngagement): number {
  return (
    b.year - a.year ||
    b.month - a.month ||
    b.custom_engagement_id - a.custom_engagement_id
  );
}

/**
 * Collapse custom engagements into chips: one per label (case- and
 * spacing-insensitive), each holding every entry newest first and showing the
 * newest entry's spelling. Chips are ordered by their newest entry. Blank
 * labels are dropped. `rows` may be missing (an API that predates api#744).
 */
export function mergeCustomEngagements(
  rows: readonly CustomEngagement[] | null | undefined,
): CustomEngagementChip[] {
  const groups = new Map<string, CustomEngagement[]>();
  for (const row of [...(rows ?? [])].sort(newestFirst)) {
    const key = labelKey(row.label);
    if (!key) continue;
    const list = groups.get(key);
    if (list) list.push(row);
    else groups.set(key, [row]);
  }
  // Map preserves insertion order, and rows were visited newest first, so
  // the chips are already ordered by their newest entry.
  return [...groups.entries()].map(([key, entries]) => ({
    label: entries[0].label.trim(),
    key: `custom:${key}`,
    entries,
  }));
}

/** Hover text for a custom chip: each distinct month, newest first. */
export function customEngagementChipTitle(chip: CustomEngagementChip): string {
  const seen = new Set<string>();
  for (const e of chip.entries) seen.add(formatEngagementMonth(e.month, e.year));
  return [...seen].join(", ");
}

/** May this viewer remove at least one entry behind the chip? */
export function canManageCustomChip(chip: CustomEngagementChip): boolean {
  return chip.entries.some((e) => e.can_delete);
}
