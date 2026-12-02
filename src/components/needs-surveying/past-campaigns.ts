/**
 * Past survey campaigns (api#714) — the pure helpers behind the engineer's
 * campaign-groups page. (The Survey tab's group boxes use
 * `campaign-group-boxes.ts`.)
 *
 * Every campaign is one graduation year + one cycle. The one each year is
 * running right now comes back `live` (numbers computed on the read, same
 * rules as the Progress table); the rest were frozen when their cycle ended.
 * Numbers only — nothing here names a person.
 */
import type { components } from "@/types/api.gen";

export type CampaignHistoryItem =
  components["schemas"]["SurveyCampaignHistoryItem"];
export type CampaignGroupItem = components["schemas"]["SurveyCampaignGroupItem"];

export type YearCampaigns = {
  graduationYear: number;
  /** Newest first: highest cycle first. */
  campaigns: CampaignHistoryItem[];
};

/**
 * One entry per graduation year, newest year first, each year's campaigns
 * newest first. Sorted here rather than trusting the API's order, so the panel
 * reads the same whatever order the rows arrive in.
 */
export function groupByYear(items: CampaignHistoryItem[]): YearCampaigns[] {
  const byYear = new Map<number, CampaignHistoryItem[]>();
  for (const item of items) {
    const list = byYear.get(item.graduation_year) ?? [];
    list.push(item);
    byYear.set(item.graduation_year, list);
  }
  return [...byYear.entries()]
    .sort(([a], [b]) => b - a)
    .map(([graduationYear, campaigns]) => ({
      graduationYear,
      campaigns: [...campaigns].sort((a, b) => b.cycle_seq - a.cycle_seq),
    }));
}

/** "50%" / "33.3%", or "—" when nobody was emailed (a rate over 0 is not 0%). */
export function formatCampaignRate(rate: number | null | undefined): string {
  if (rate === null || rate === undefined || !Number.isFinite(rate)) return "—";
  return `${Number.isInteger(rate) ? rate : rate.toFixed(1)}%`;
}

/** A count, or "—" for one that is not tracked (opened). Never a fake 0. */
export function formatCount(n: number | null | undefined): string {
  return n === null || n === undefined ? "—" : n.toLocaleString();
}

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/** "Oct 22, 2026" from an ISO date, without a timezone shift. */
export function formatIsoDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return "—";
  const month = MONTHS[Number(m[2]) - 1];
  return month ? `${month} ${Number(m[3])}, ${m[1]}` : "—";
}

/** "Oct 22, 2026 – Dec 2, 2026", or "Oct 22, 2026 – now" while live. */
export function formatCampaignDates(item: CampaignHistoryItem): string {
  const start = formatIsoDate(item.start_date);
  const end = item.live ? "now" : formatIsoDate(item.end_date);
  return `${start} – ${end}`;
}

/** What the status column says: "Running (active)" for live, else "Ended". */
export function campaignStateLabel(item: CampaignHistoryItem): string {
  if (item.live) {
    return item.status && item.status !== "ended"
      ? `Current (${item.status})`
      : "Ended";
  }
  return "Ended";
}

/** Campaigns not already in `group`, for its "Add a campaign" picker. */
export function campaignsNotInGroup(
  all: CampaignHistoryItem[],
  group: CampaignGroupItem,
): CampaignHistoryItem[] {
  const inGroup = new Set(group.campaigns.map((c) => c.survey_campaign_id));
  return all.filter((c) => !inGroup.has(c.survey_campaign_id));
}

/**
 * The campaign name for a row that already shows its year: drops the default
 * label's "Class of 2013, " prefix so the Year column isn't repeated. A label
 * the engineer renamed is shown as typed.
 */
export function campaignRowLabel(item: CampaignHistoryItem): string {
  const prefix = `Class of ${item.graduation_year}, `;
  return item.label.startsWith(prefix)
    ? item.label.slice(prefix.length)
    : item.label;
}
