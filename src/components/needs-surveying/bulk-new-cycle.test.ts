import { describe, expect, it } from "vitest";

import {
  canStartSingleNewCycle,
  formatRestartDate,
  planBulkNewCycle,
  singleNewCycleRequest,
} from "./bulk-new-cycle";

const p = (
  graduation_year: number,
  would_email: number,
  restarted_on: string | null = null,
) => ({
  graduation_year,
  current_cycle: 1,
  next_cycle: 2,
  current_status: "scheduled",
  would_email,
  previously_emailed: 0,
  already_restarted: restarted_on !== null,
  restarted_on,
});

describe("planBulkNewCycle", () => {
  it("acts on years with someone to email, newest first, and totals them", () => {
    const plan = planBulkNewCycle([p(2012, 15), p(2026, 122), p(2013, 0)]);
    expect(plan.years.map((y) => y.graduation_year)).toEqual([2026, 2012]);
    expect(plan.totalPeople).toBe(137);
    expect(plan.skipped).toEqual([2013]);
    expect(plan.alreadyRestarted).toEqual([]);
  });
  it("is empty when nobody can be emailed", () => {
    expect(planBulkNewCycle([p(2013, 0)])).toEqual({
      years: [],
      skipped: [2013],
      alreadyRestarted: [],
      totalPeople: 0,
    });
  });
  it("skips years already restarted in the last 14 days and lists them (api#736)", () => {
    const plan = planBulkNewCycle([
      p(2023, 400, "2026-12-02"),
      p(2025, 90),
      p(2024, 0, "2026-12-02"),
    ]);
    expect(plan.years.map((y) => y.graduation_year)).toEqual([2025]);
    expect(plan.totalPeople).toBe(90);
    // A restarted year is listed as restarted, not as "nobody to email".
    expect(plan.skipped).toEqual([]);
    expect(plan.alreadyRestarted).toEqual([
      { graduation_year: 2024, restarted_on: "2026-12-02" },
      { graduation_year: 2023, restarted_on: "2026-12-02" },
    ]);
  });
  it("a second press after every year was restarted does nothing", () => {
    const plan = planBulkNewCycle([
      p(2023, 400, "2026-12-02"),
      p(2025, 90, "2026-12-02"),
    ]);
    expect(plan.years).toEqual([]);
    expect(plan.totalPeople).toBe(0);
    expect(plan.alreadyRestarted).toHaveLength(2);
  });
});

describe("formatRestartDate", () => {
  it("formats a date-only string without a timezone shift", () => {
    expect(formatRestartDate("2026-12-02")).toBe("Dec 2, 2026");
  });
  it("falls back when the date is missing", () => {
    expect(formatRestartDate(null)).toBe("recently");
  });
});

describe("single-year new cycle (api#736)", () => {
  const fresh = { already_restarted: false };
  const restarted = { already_restarted: true };

  it("never sends force for a year that was not restarted", () => {
    expect(singleNewCycleRequest("2026-12-10", fresh, true)).toEqual({
      start_date: "2026-12-10",
      force: false,
    });
    expect(canStartSingleNewCycle(fresh, false)).toBe(true);
  });
  it("needs the explicit confirm before a restarted year can start", () => {
    expect(canStartSingleNewCycle(restarted, false)).toBe(false);
    expect(singleNewCycleRequest("2026-12-10", restarted, false)).toEqual({
      start_date: "2026-12-10",
      force: false,
    });
  });
  it("sends force only after that confirm", () => {
    expect(canStartSingleNewCycle(restarted, true)).toBe(true);
    expect(singleNewCycleRequest("2026-12-10", restarted, true)).toEqual({
      start_date: "2026-12-10",
      force: true,
    });
  });
  it("cannot start before the preview loads", () => {
    expect(canStartSingleNewCycle(null, true)).toBe(false);
  });
});
