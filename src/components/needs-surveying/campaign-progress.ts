/**
 * The numbers behind the at-a-glance campaign table (#543).
 *
 * Pure, so the arithmetic that decides what staff read off the screen is
 * testable without rendering anything. The backend supplies `recipients`,
 * `replied`, `confirmed` and `awaiting_review` per year, already scoped to that year's
 * current cycle; everything derived from them lives here rather than inline in
 * JSX, where a wrong denominator is invisible.
 */
import type { components } from "@/types/api.gen";

type SurveyScheduleItem = components["schemas"]["SurveyScheduleItem"];

export type CampaignProgressRow = {
  graduationYear: number;
  status: string;
  /** Distinct alumni emailed in this cycle. The denominator for everything. */
  emailed: number;
  replied: number;
  /**
   * Alumni who answered "everything looks good" (`confirmed`, #755/#836). A
   * SUBSET of `replied` — a reply that changed nothing, so it never reaches
   * `toReview` or `applied`. Shown right after "Replied" because it is what
   * explains the gap between that number and the outcome columns.
   */
  confirmed: number;
  /** Emailed and not yet replied. Includes people mid-cadence who may still. */
  silent: number;
  /** Replies sitting in the review queue — the actionable number. */
  toReview: number;
  /**
   * Alumni whose submission staff ACCEPTED onto the record (#497).
   *
   * The pay-off column: how much of what came back was actually usable.
   */
  applied: number;
  /**
   * Alumni whose submission staff DISCARDED (#497).
   *
   * A rejected submission is thrown away, so the alum still owes a reply: the
   * backend deliberately excludes `rejected` from what counts as a reply, which
   * means the same person legitimately shows up here AND in `silent` (and later
   * in `needsFollowUp`). That double-count is the truth, not a bug — but it is
   * also why these three status columns must never be presented as a partition.
   */
  rejected: number;
  /**
   * Had all three emails and never replied (`non_responders`). A SUBSET of
   * `silent`, and a much stronger claim: these people are done with the
   * automated cadence, so the only thing left is someone picking up the phone.
   */
  needsFollowUp: number;
  /** 0–100, or null when nobody has been emailed yet — a rate over zero
   *  recipients is not 0%, it is undefined, and showing "0%" for a campaign
   *  that has not started reads as a failure rather than as "not yet". */
  responseRate: number | null;
  /**
   * Median ACTIVE seconds this cycle's respondents spent filling the survey, or
   * null when nothing usable has come back yet (nobody has replied, or every
   * reply predates the measurement). Null is a real answer the table renders as
   * a dash — 0 would read as "instant", which is a different and wrong claim.
   */
  medianFillSeconds: number | null;
};

/**
 * The table's response rate: replied over emailed, as a whole percentage, or
 * null when nobody was emailed. One function so every table that shows a Rate
 * (this one and the campaign-group boxes) rounds it the same way.
 */
export function progressRate(replied: number, emailed: number): number | null {
  return emailed > 0 ? Math.round((replied / emailed) * 100) : null;
}

export function toProgressRow(item: SurveyScheduleItem): CampaignProgressRow {
  const emailed = item.recipients ?? 0;
  const replied = item.replied ?? 0;
  // `median_fill_seconds` is a new field; read it defensively so this compiles
  // before `api.gen.ts` is regenerated against the backend (see the note in the
  // handoff). Structural, so it keeps working once the generated type has it.
  const median = (item as { median_fill_seconds?: number | null })
    .median_fill_seconds;
  return {
    graduationYear: item.graduation_year,
    status: item.status,
    emailed,
    replied,
    confirmed: item.confirmed ?? 0,
    // Clamped: `replied` can only exceed `emailed` if the two counts were built
    // from different populations, which would be a backend bug — but a negative
    // "still silent" on screen would be a puzzle rather than a report.
    silent: Math.max(0, emailed - replied),
    toReview: item.awaiting_review ?? 0,
    applied: item.applied ?? 0,
    rejected: item.rejected ?? 0,
    needsFollowUp: item.non_responders ?? 0,
    responseRate: progressRate(replied, emailed),
    medianFillSeconds:
      typeof median === "number" && Number.isFinite(median) && median >= 0
        ? median
        : null,
  };
}

/** Newest cohort first — the campaign most likely to be running right now. */
export function toProgressRows(
  items: SurveyScheduleItem[],
): CampaignProgressRow[] {
  return [...items]
    .map(toProgressRow)
    .sort((a, b) => b.graduationYear - a.graduationYear);
}

export type CampaignProgressTotals = Omit<
  CampaignProgressRow,
  "graduationYear" | "status"
>;

/**
 * Account-wide totals.
 *
 * The overall rate is recomputed from the summed counts, NOT averaged from the
 * per-year rates: averaging percentages weights a 4-person cohort the same as a
 * 400-person one and quietly reports a number that is true of no population.
 *
 * Every count column sums down its own year column and nothing else. In
 * particular `toReview`, `applied` and `rejected` are distinct-alumni counts per
 * outcome, not slices of a whole: one alum who submitted twice with different
 * outcomes is in two of them, and a rejected alum is also still in `silent`.
 * Summing ACROSS those columns is meaningless, so this returns no such total and
 * nothing downstream should invent one.
 */
export function totalProgress(
  rows: CampaignProgressRow[],
): CampaignProgressTotals {
  const emailed = rows.reduce((n, r) => n + r.emailed, 0);
  const replied = rows.reduce((n, r) => n + r.replied, 0);
  return {
    emailed,
    replied,
    confirmed: rows.reduce((n, r) => n + r.confirmed, 0),
    silent: rows.reduce((n, r) => n + r.silent, 0),
    toReview: rows.reduce((n, r) => n + r.toReview, 0),
    applied: rows.reduce((n, r) => n + r.applied, 0),
    rejected: rows.reduce((n, r) => n + r.rejected, 0),
    needsFollowUp: rows.reduce((n, r) => n + r.needsFollowUp, 0),
    responseRate: progressRate(replied, emailed),
    // No account-wide median: a median of per-year medians is true of no
    // population, and the raw per-response times are not carried up here to
    // compute a real one. The totals row shows a dash rather than a figure that
    // looks authoritative and is not.
    medianFillSeconds: null,
  };
}

/** "—" for an undefined rate, so an unstarted campaign never reads as 0%. */
export function formatRate(rate: number | null): string {
  return rate === null ? "—" : `${rate}%`;
}

/**
 * A median fill time as a short human string — "45s", "1m 05s", "12m 30s" — or
 * "—" when there is nothing to show (no usable reply yet). Honest about being a
 * median of active time, not a stopwatch: seconds under a minute, minutes and
 * seconds above it, and never "0s", since a null (not a zero) is what "no data"
 * looks like here.
 */
export function formatFillTime(seconds: number | null): string {
  if (seconds === null || !Number.isFinite(seconds) || seconds < 0) return "—";
  const whole = Math.round(seconds);
  if (whole < 60) return `${whole}s`;
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${mins}m ${String(secs).padStart(2, "0")}s`;
}
