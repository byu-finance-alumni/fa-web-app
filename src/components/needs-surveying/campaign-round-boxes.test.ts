import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import {
  roundTitle,
  sortRoundsNewestFirst,
  type CampaignGroupProgressRow,
  type CampaignRoundProgress,
} from "./campaign-group-boxes";

/**
 * Previous campaigns "pushed down" under the Campaign Progress table: one box
 * per round (cycles that ended the same day), in the Progress table's format.
 */

vi.mock("@/lib/api-client", () => ({ clientGet: vi.fn(() => new Promise(() => {})) }));
vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: unknown }) =>
    createElement("a", { href, ...rest }, children as never),
}));

const { CampaignRoundBoxList, CampaignRoundBoxes } = await import("./CampaignRoundBoxes");
const { CampaignProgressTable } = await import("./CampaignProgressTable");

function row(over: Partial<CampaignGroupProgressRow> = {}): CampaignGroupProgressRow {
  return {
    survey_campaign_id: 1,
    graduation_year: 2023,
    cycle_seq: 1,
    label: "Class of 2023, Oct 2026 survey",
    live: false,
    status: "active",
    start_date: "2026-10-22",
    end_date: "2026-12-02",
    recipients: 10,
    replied: 4,
    confirmed: 2,
    no_reply_yet: 6,
    awaiting_review: 1,
    applied: 1,
    rejected: 0,
    non_responders: 3,
    median_fill_seconds: 125,
    ...over,
  };
}

function round(over: Partial<CampaignRoundProgress> = {}): CampaignRoundProgress {
  return {
    ended_on: "2026-12-02",
    rows: [row(), row({ survey_campaign_id: 2, graduation_year: 2022 })],
    totals: {
      recipients: 20,
      replied: 8,
      confirmed: 4,
      no_reply_yet: 12,
      awaiting_review: 2,
      applied: 2,
      rejected: 0,
      non_responders: 6,
    },
    ...over,
  };
}

function headers(html: string): string[] {
  return [...html.matchAll(/<th[^>]*>([^<]*)<\/th>/g)].map((m) => m[1]);
}

describe("previous-round boxes", () => {
  it("render nothing at all when no campaign has ended", () => {
    expect(renderToStaticMarkup(createElement(CampaignRoundBoxList, { rounds: [] }))).toBe("");
    // While loading there is no box either (no flash of an empty one).
    expect(renderToStaticMarkup(createElement(CampaignRoundBoxes))).toBe("");
  });

  it("have exactly the Campaign Progress table's columns, an All years row and a dated title", () => {
    const html = renderToStaticMarkup(createElement(CampaignRoundBoxList, { rounds: [round()] }));
    const table = renderToStaticMarkup(
      createElement(CampaignProgressTable, {
        schedules: [
          {
            survey_schedule_id: 1,
            graduation_year: 2023,
            start_date: "2026-10-22",
            status: "active",
          } as never,
        ],
      }),
    );
    expect(headers(html)).toEqual(headers(table));
    expect(html).toContain("Previous campaign · ended Dec 2, 2026");
    expect(html).toContain("All years");
    expect(html).toContain("ended"); // a past row never reads as still active
    expect(html).toContain("40%");
  });

  it("render one box per round", () => {
    const html = renderToStaticMarkup(
      createElement(CampaignRoundBoxList, {
        rounds: [round(), round({ ended_on: "2026-06-01" })],
      }),
    );
    expect(html.match(/Previous campaign · ended/g)).toHaveLength(2);
    expect(html.indexOf("Dec 2, 2026")).toBeLessThan(html.indexOf("Jun 1, 2026"));
  });

  it("title the date as a calendar day, with no time-zone shift", () => {
    expect(roundTitle("2026-12-02")).toBe("Previous campaign · ended Dec 2, 2026");
    expect(roundTitle("2027-01-01")).toBe("Previous campaign · ended Jan 1, 2027");
    expect(roundTitle("garbage")).toBe("Previous campaign");
  });

  it("sort newest round first", () => {
    const out = sortRoundsNewestFirst([
      round({ ended_on: "2026-06-01" }),
      round({ ended_on: "2026-12-02" }),
    ]);
    expect(out.map((r) => r.ended_on)).toEqual(["2026-12-02", "2026-06-01"]);
  });
});
