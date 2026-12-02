import { describe, expect, it } from "vitest";

import { planBulkNewCycle } from "./bulk-new-cycle";

const p = (graduation_year: number, would_email: number) => ({
  graduation_year,
  current_cycle: 1,
  next_cycle: 2,
  current_status: "scheduled",
  would_email,
  previously_emailed: 0,
});

describe("planBulkNewCycle", () => {
  it("acts on years with someone to email, newest first, and totals them", () => {
    const plan = planBulkNewCycle([p(2012, 15), p(2026, 122), p(2013, 0)]);
    expect(plan.years.map((y) => y.graduation_year)).toEqual([2026, 2012]);
    expect(plan.totalPeople).toBe(137);
    expect(plan.skipped).toEqual([2013]);
  });
  it("is empty when nobody can be emailed", () => {
    expect(planBulkNewCycle([p(2013, 0)])).toEqual({
      years: [],
      skipped: [2013],
      totalPeople: 0,
    });
  });
});
