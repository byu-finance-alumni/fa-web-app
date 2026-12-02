/**
 * The numbers behind the campaign-group boxes on the Survey tab's Progress view
 * (the boxes that replaced the "Campaign history" panel).
 *
 * Each box is a copy of the Campaign Progress table, one row per campaign in an
 * engineer-made group. The backend sends the rows already computed — live ones
 * with the Progress table's own code, past ones as saved when their cycle
 * ended — so this only formats. A null is "not known" (a campaign saved before
 * the full row was kept) and always renders as a dash, never 0.
 */
import type { components } from "@/types/api.gen";
import { progressRate } from "./campaign-progress";

export type CampaignGroupProgress =
  components["schemas"]["SurveyCampaignGroupProgress"];
export type CampaignGroupProgressRow =
  components["schemas"]["SurveyCampaignProgressRow"];

/** A count, or "—" when it was not saved for that campaign. */
export function formatGroupCount(n: number | null | undefined): string {
  return n === null || n === undefined ? "—" : n.toLocaleString();
}

/** The Rate column, rounded exactly as the Progress table rounds it. */
export function groupRowRate(row: {
  recipients: number;
  replied: number;
}): number | null {
  return progressRate(row.replied, row.recipients);
}

/**
 * The Status column. A live campaign shows its schedule status, as the
 * Progress table does. A past one says "ended": the status it had when its
 * cycle ended (often still "active") would read as if it were still running.
 */
export function groupRowStatus(row: CampaignGroupProgressRow): string {
  if (!row.live) return "ended";
  return row.status ?? "ended";
}

/** Newest group first (the API already orders them; kept stable here). */
export function sortGroupsNewestFirst(
  groups: CampaignGroupProgress[],
): CampaignGroupProgress[] {
  return [...groups].sort((a, b) => {
    const at = a.created_at ? Date.parse(a.created_at) : 0;
    const bt = b.created_at ? Date.parse(b.created_at) : 0;
    if (bt !== at) return bt - at;
    return b.survey_campaign_group_id - a.survey_campaign_group_id;
  });
}
