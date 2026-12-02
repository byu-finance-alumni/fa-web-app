import { describe, expect, it } from "vitest";
import {
  campaignRowLabel,
  campaignStateLabel,
  campaignsNotInGroup,
  formatCampaignDates,
  formatCampaignRate,
  formatCount,
  formatIsoDate,
  groupByYear,
  type CampaignGroupItem,
  type CampaignHistoryItem,
} from "./past-campaigns";

function item(over: Partial<CampaignHistoryItem> = {}): CampaignHistoryItem {
  return {
    survey_campaign_id: 1,
    graduation_year: 2023,
    cycle_seq: 1,
    label: "Class of 2023, Oct 2026 survey",
    label_is_custom: false,
    start_date: "2026-10-22",
    end_date: null,
    live: true,
    status: "active",
    sent: 10,
    opened: null,
    filled_out: 5,
    bounced: 1,
    response_rate: 50,
    frozen_at: null,
    ...over,
  };
}

describe("groupByYear", () => {
  it("puts the newest year first and each year's newest campaign first", () => {
    const out = groupByYear([
      item({ survey_campaign_id: 1, graduation_year: 2021, cycle_seq: 1 }),
      item({ survey_campaign_id: 2, graduation_year: 2023, cycle_seq: 1 }),
      item({ survey_campaign_id: 3, graduation_year: 2023, cycle_seq: 2 }),
    ]);
    expect(out.map((y) => y.graduationYear)).toEqual([2023, 2021]);
    expect(out[0].campaigns.map((c) => c.cycle_seq)).toEqual([2, 1]);
  });

  it("is empty for no campaigns", () => {
    expect(groupByYear([])).toEqual([]);
  });
});

describe("formatting", () => {
  it("never shows an untracked or undefined number as 0", () => {
    expect(formatCount(null)).toBe("—");
    expect(formatCount(0)).toBe("0");
    expect(formatCampaignRate(null)).toBe("—");
    expect(formatCampaignRate(50)).toBe("50%");
    expect(formatCampaignRate(33.3)).toBe("33.3%");
  });

  it("formats ISO dates without shifting the day", () => {
    expect(formatIsoDate("2026-12-04")).toBe("Dec 4, 2026");
    expect(formatIsoDate(null)).toBe("—");
  });

  it("shows a live campaign as running to now and a past one to its end date", () => {
    expect(formatCampaignDates(item())).toBe("Oct 22, 2026 – now");
    expect(
      formatCampaignDates(item({ live: false, end_date: "2026-12-02" })),
    ).toBe("Oct 22, 2026 – Dec 2, 2026");
    expect(campaignStateLabel(item())).toBe("Current (active)");
    expect(campaignStateLabel(item({ live: false }))).toBe("Ended");
  });
});

describe("campaignsNotInGroup", () => {
  it("offers only campaigns the group does not already hold", () => {
    const a = item({ survey_campaign_id: 1 });
    const b = item({ survey_campaign_id: 2 });
    const group: CampaignGroupItem = {
      survey_campaign_group_id: 9,
      name: "G",
      created_at: null,
      campaigns: [a],
      totals: {
        campaigns: 1,
        sent: 10,
        opened: null,
        filled_out: 5,
        bounced: 1,
        response_rate: 50,
      },
    };
    expect(campaignsNotInGroup([a, b], group).map((c) => c.survey_campaign_id)).toEqual([2]);
  });
});

describe("campaignRowLabel", () => {
  it("drops the year prefix from a default label", () => {
    expect(
      campaignRowLabel({ graduation_year: 2013, label: "Class of 2013, Aug 2026 survey" } as CampaignHistoryItem),
    ).toBe("Aug 2026 survey");
  });
  it("keeps a renamed label as typed", () => {
    expect(
      campaignRowLabel({ graduation_year: 2013, label: "Holiday re-send" } as CampaignHistoryItem),
    ).toBe("Holiday re-send");
  });
});
