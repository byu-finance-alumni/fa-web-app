import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import {
  canManageCustomChip,
  customEngagementChipTitle,
  engagementChipKey,
  engagementChipTitle,
  formatEngagementDay,
  formatEngagementMonth,
  mergeCustomEngagements,
  type CustomEngagement,
} from "./engagement-history";

/**
 * fa-web-api #715: an "Engagement history" chip row directly under Tags,
 * derived by the API from interactions and event attendance. The collapsing,
 * event text and delete behaviour are tested in the API; here we pin the hover
 * text and that the row is on the profile for every role.
 */

describe("engagement history chips", () => {
  it("formats API calendar days without shifting a day", () => {
    expect(formatEngagementDay("2026-03-01")).toBe("Mar 1, 2026");
    expect(formatEngagementDay("not-a-date")).toBe("not-a-date");
  });

  it("hover lists every date for a repeated interaction type", () => {
    expect(
      engagementChipTitle({
        kind: "interaction",
        label: "Coffee chat",
        dates: ["2026-05-03", "2026-03-01"],
      }),
    ).toBe("May 3, 2026, Mar 1, 2026");
  });

  it("says so when there is no date", () => {
    expect(
      engagementChipTitle({ kind: "interaction", label: "Email", dates: [] }),
    ).toBe("No date on file");
  });

  it("keys an interaction and an event with the same label apart", () => {
    const a = engagementChipKey({ kind: "interaction", label: "X", dates: [] });
    const b = engagementChipKey({ kind: "event", label: "X", dates: [] });
    expect(a).not.toBe(b);
  });
});

describe("profile page", () => {
  const page = readFileSync(
    resolve(process.cwd(), "src/app/(app)/alumni/[id]/page.tsx"),
    "utf8",
  );

  it("renders the Engagement history row in both headers", () => {
    expect(page.match(/<EngagementHistoryRow\b/g)?.length).toBe(2);
    expect(page).toContain("Engagement history");
  });

  it("is not gated on an edit role (the API already scopes the data)", () => {
    for (const m of page.matchAll(/\{canEdit[^}]*<EngagementHistoryRow/g)) {
      throw new Error(`Engagement history is gated on canEdit: ${m[0]}`);
    }
  });
});

/* ------------------------------------------ custom engagements (api#744) -- */

let nextId = 1;
function ce(
  label: string,
  month: number,
  year: number,
  can_delete = false,
): CustomEngagement {
  return {
    custom_engagement_id: nextId++,
    label,
    month,
    year,
    created_at: "2026-12-10T00:00:00Z",
    can_delete,
  };
}

describe("custom engagement chips", () => {
  it("formats month + year", () => {
    expect(formatEngagementMonth(3, 2026)).toBe("Mar 2026");
    expect(formatEngagementMonth(12, 2025)).toBe("Dec 2025");
    expect(formatEngagementMonth(13, 2025)).toBe("2025");
  });

  it("collapses the same label into one chip with every date, newest first", () => {
    const chips = mergeCustomEngagements([
      ce("Case competition host", 3, 2024),
      ce("Panel judge", 6, 2025),
      ce("Case competition host", 11, 2026),
      ce("Case competition host", 1, 2025),
    ]);
    expect(chips.map((c) => c.label)).toEqual([
      "Case competition host",
      "Panel judge",
    ]);
    expect(customEngagementChipTitle(chips[0])).toBe(
      "Nov 2026, Jan 2025, Mar 2024",
    );
    expect(customEngagementChipTitle(chips[1])).toBe("Jun 2025");
  });

  it("ignores case and spacing; the newest spelling is the label", () => {
    const chips = mergeCustomEngagements([
      ce("case competition host", 1, 2024),
      ce("  Case   Competition Host ", 1, 2026),
    ]);
    expect(chips).toHaveLength(1);
    expect(chips[0].label).toBe("Case   Competition Host");
    expect(chips[0].entries).toHaveLength(2);
  });

  it("orders chips by their newest entry", () => {
    const chips = mergeCustomEngagements([
      ce("Older", 12, 2020),
      ce("Newer", 1, 2021),
      ce("Older", 5, 2019),
    ]);
    expect(chips.map((c) => c.label)).toEqual(["Newer", "Older"]);
  });

  it("lists a repeated month once on hover but keeps both entries to remove", () => {
    const [chip] = mergeCustomEngagements([
      ce("Guest lecture", 4, 2026, true),
      ce("Guest lecture", 4, 2026, true),
    ]);
    expect(customEngagementChipTitle(chip)).toBe("Apr 2026");
    expect(chip.entries).toHaveLength(2);
  });

  it("drops blank labels and survives an API without the field", () => {
    expect(mergeCustomEngagements([ce("   ", 1, 2026)])).toEqual([]);
    expect(mergeCustomEngagements(undefined)).toEqual([]);
    expect(mergeCustomEngagements(null)).toEqual([]);
  });

  it("keys custom chips apart from interaction and event chips", () => {
    const [chip] = mergeCustomEngagements([ce("Coffee chat", 1, 2026)]);
    const others = (["interaction", "event"] as const).map((kind) =>
      engagementChipKey({ kind, label: "Coffee chat", dates: [] }),
    );
    expect(others).not.toContain(chip.key);
  });

  it("is manageable only when the viewer may remove an entry behind it", () => {
    const [mixed] = mergeCustomEngagements([
      ce("Mentor", 1, 2026, false),
      ce("Mentor", 2, 2026, true),
    ]);
    const [locked] = mergeCustomEngagements([ce("Speaker", 1, 2026, false)]);
    expect(canManageCustomChip(mixed)).toBe(true);
    expect(canManageCustomChip(locked)).toBe(false);
  });
});

describe("Add engagement placement", () => {
  const timeline = readFileSync(
    resolve(process.cwd(), "src/components/alumni/InteractionTimeline.tsx"),
    "utf8",
  );

  it("sits next to Log interaction on the same canAdd gate", () => {
    const gate = timeline.indexOf("{canAdd ? (");
    const add = timeline.indexOf("<AddEngagementButton");
    const log = timeline.indexOf("<AddInteractionButton");
    expect(gate).toBeGreaterThan(-1);
    expect(add).toBeGreaterThan(gate);
    expect(log).toBeGreaterThan(add);
  });
});
