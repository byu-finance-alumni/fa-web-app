import type { components } from "@/types/api.gen";

type SurveyNewCyclePreview = components["schemas"]["SurveyNewCyclePreview"];

export type BulkNewCyclePlan = {
  /** Years that will get a new cycle, newest first. */
  years: SurveyNewCyclePreview[];
  /** Years left alone because the new cycle would email nobody. */
  skipped: number[];
  /** Sum of `would_email` across `years`. */
  totalPeople: number;
};

/**
 * Which years "Start new cycle for all years" acts on. A year whose new cycle
 * would email nobody is skipped: advancing it would only freeze a campaign and
 * open an empty one.
 */
export function planBulkNewCycle(
  previews: SurveyNewCyclePreview[],
): BulkNewCyclePlan {
  const sorted = [...previews].sort(
    (a, b) => b.graduation_year - a.graduation_year,
  );
  const years = sorted.filter((p) => p.would_email > 0);
  const skipped = sorted
    .filter((p) => p.would_email <= 0)
    .map((p) => p.graduation_year);
  const totalPeople = years.reduce((n, p) => n + p.would_email, 0);
  return { years, skipped, totalPeople };
}
