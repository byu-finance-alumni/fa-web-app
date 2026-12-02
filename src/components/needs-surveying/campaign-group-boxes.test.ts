import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import {
  formatGroupCount,
  groupRowRate,
  groupRowStatus,
  sortGroupsNewestFirst,
  type CampaignGroupProgress,
  type CampaignGroupProgressRow,
} from "./campaign-group-boxes";

/**
 * The campaign-group boxes on the Survey tab: each one a copy of the Campaign
 * Progress table. Rendered with react-dom/server (no DOM, no fetch).
 */

vi.mock("@/lib/api-client", () => ({ clientGet: vi.fn(() => new Promise(() => {})) }));
vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: unknown }) =>
    createElement("a", { href, ...rest }, children as never),
}));

const { CampaignGroupBox, CampaignGroupsEmpty, CampaignGroupBoxes } = await import(
  "./CampaignGroupBoxes"
);
const { CampaignProgressTable } = await import("./CampaignProgressTable");

function row(over: Partial<CampaignGroupProgressRow> = {}): CampaignGroupProgressRow {
  return {
    survey_campaign_id: 1,
    graduation_year: 2023,
    cycle_seq: 1,
    label: "Class of 2023, Oct 2026 survey",
    live: true,
    status: "active",
    start_date: "2026-10-22",
    end_date: null,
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

function group(over: Partial<CampaignGroupProgress> = {}): CampaignGroupProgress {
  return {
    survey_campaign_group_id: 1,
    name: "Dec 2026 re-sends",
    created_at: "2026-12-02T10:00:00Z",
    rows: [row()],
    totals: {
      recipients: 10,
      replied: 4,
      confirmed: 2,
      no_reply_yet: 6,
      awaiting_review: 1,
      applied: 1,
      rejected: 0,
      non_responders: 3,
    },
    ...over,
  };
}

function headers(html: string): string[] {
  return [...html.matchAll(/<th[^>]*>([^<]*)<\/th>/g)].map((m) => m[1]);
}

describe("a group box", () => {
  it("has exactly the Campaign Progress table's columns, in order", () => {
    const box = renderToStaticMarkup(createElement(CampaignGroupBox, { group: group() }));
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
    expect(headers(box)).toEqual(headers(table));
  });

  it("is titled with the group name and has an All years row", () => {
    const html = renderToStaticMarkup(createElement(CampaignGroupBox, { group: group() }));
    expect(html).toContain("Dec 2026 re-sends");
    expect(html).toContain("All years");
    expect(html).toContain("40%"); // 4 / 10, rounded like the Progress table
    expect(html).toContain("2m 05s");
  });

  it("shows dashes, not zeros, for a campaign saved before the full row was kept", () => {
    const legacy = row({
      live: false,
      status: "active",
      confirmed: null,
      no_reply_yet: null,
      awaiting_review: null,
      applied: null,
      rejected: null,
      non_responders: null,
      median_fill_seconds: null,
    });
    const html = renderToStaticMarkup(
      createElement(CampaignGroupBox, {
        group: group({
          rows: [legacy],
          totals: {
            recipients: 10,
            replied: 4,
            confirmed: null,
            no_reply_yet: null,
            awaiting_review: null,
            applied: null,
            rejected: null,
            non_responders: null,
          },
        }),
      }),
    );
    const cells = [...html.matchAll(/<td[^>]*>([^<]*)<\/td>/g)].map((m) => m[1]);
    // Year, Status, Emailed, Replied, Looks good, Rate, Median, No reply yet...
    expect(cells.slice(0, 12)).toEqual([
      "2023", "ended", "10", "4", "—", "40%", "—", "—", "—", "—", "—", "—",
    ]);
  });

  it("is read-only: no buttons, no exports", () => {
    const html = renderToStaticMarkup(createElement(CampaignGroupBox, { group: group() }));
    expect(html).not.toContain("<button");
    expect(html).not.toContain("Export");
  });
});

describe("no groups yet", () => {
  it("points an engineer at the engineer console", () => {
    const html = renderToStaticMarkup(createElement(CampaignGroupsEmpty, { isEngineer: true }));
    expect(html).toContain("No campaign groups yet");
    expect(html).toContain("Engineer → Campaign groups");
    expect(html).toContain('href="/engineer/campaign-groups"');
  });

  it("everyone else just reads that there are none", () => {
    const html = renderToStaticMarkup(createElement(CampaignGroupsEmpty, { isEngineer: false }));
    expect(html).toContain("No campaign groups yet");
    expect(html).not.toContain("Engineer");
    expect(html).not.toContain("href");
  });
});

it("starts in a loading state", () => {
  const html = renderToStaticMarkup(createElement(CampaignGroupBoxes, {}));
  expect(html).toContain("Loading campaign groups");
});

describe("helpers", () => {
  it("formats an unknown count as a dash and a zero as 0", () => {
    expect(formatGroupCount(null)).toBe("—");
    expect(formatGroupCount(0)).toBe("0");
  });

  it("rounds the rate like the Progress table and has none over zero emailed", () => {
    expect(groupRowRate({ recipients: 3, replied: 1 })).toBe(33);
    expect(groupRowRate({ recipients: 0, replied: 0 })).toBeNull();
  });

  it("a past campaign reads as ended, a live one as its schedule status", () => {
    expect(groupRowStatus(row({ live: false, status: "active" }))).toBe("ended");
    expect(groupRowStatus(row({ live: true, status: "paused" }))).toBe("paused");
  });

  it("sorts newest group first", () => {
    const out = sortGroupsNewestFirst([
      group({ survey_campaign_group_id: 1, created_at: "2026-11-01T00:00:00Z" }),
      group({ survey_campaign_group_id: 2, created_at: "2026-12-01T00:00:00Z" }),
    ]);
    expect(out.map((g) => g.survey_campaign_group_id)).toEqual([2, 1]);
  });
});
