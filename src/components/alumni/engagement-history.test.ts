import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import {
  engagementChipKey,
  engagementChipTitle,
  formatEngagementDay,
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
