import type { components } from "@/types/api.gen";

type SurveyNewCyclePreview = components["schemas"]["SurveyNewCyclePreview"];

export type AlreadyRestartedYear = {
  graduation_year: number;
  /** `YYYY-MM-DD` the current cycle was started, or null if unknown. */
  restarted_on: string | null;
};

export type BulkNewCyclePlan = {
  /** Years that will get a new cycle, newest first. */
  years: SurveyNewCyclePreview[];
  /** Years left alone because the new cycle would email nobody. */
  skipped: number[];
  /**
   * Years left alone because their current cycle was itself started by "Start
   * new cycle" in the last 14 days (api#736). Restarting them again would drop
   * their pending reminders and send everyone the first survey a second time.
   * Newest first.
   */
  alreadyRestarted: AlreadyRestartedYear[];
  /** Sum of `would_email` across `years`. */
  totalPeople: number;
};

/**
 * Which years "Start new cycle for all years" acts on. A year already restarted
 * in the last 14 days is skipped (the bulk button never forces it), and so is a
 * year whose new cycle would email nobody: advancing it would only freeze a
 * campaign and open an empty one.
 */
export function planBulkNewCycle(
  previews: SurveyNewCyclePreview[],
): BulkNewCyclePlan {
  const sorted = [...previews].sort(
    (a, b) => b.graduation_year - a.graduation_year,
  );
  const alreadyRestarted = sorted
    .filter((p) => p.already_restarted)
    .map((p) => ({
      graduation_year: p.graduation_year,
      restarted_on: p.restarted_on ?? null,
    }));
  const open = sorted.filter((p) => !p.already_restarted);
  const years = open.filter((p) => p.would_email > 0);
  const skipped = open
    .filter((p) => p.would_email <= 0)
    .map((p) => p.graduation_year);
  const totalPeople = years.reduce((n, p) => n + p.would_email, 0);
  return { years, skipped, alreadyRestarted, totalPeople };
}

/** "Dec 2, 2026" from a `YYYY-MM-DD` (no timezone shift). */
export function formatRestartDate(iso: string | null): string {
  if (!iso) return "recently";
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

type SurveyNewCycleRequest = components["schemas"]["SurveyNewCycleRequest"];

/**
 * The single-year "Start new survey cycle" body (api#736). `force` is sent ONLY
 * when the preview says the year was already restarted in the last 14 days AND
 * the user ticked the explicit "restart it again" confirm; otherwise it is left
 * out so the server's 409 guard stays in force.
 */
export function singleNewCycleRequest(
  startDate: string,
  preview: Pick<SurveyNewCyclePreview, "already_restarted"> | null,
  confirmedRestartAgain: boolean,
): SurveyNewCycleRequest {
  if (preview?.already_restarted && confirmedRestartAgain) {
    return { start_date: startDate, force: true };
  }
  return { start_date: startDate, force: false };
}

/** Whether the single-year confirm may be pressed. */
export function canStartSingleNewCycle(
  preview: Pick<SurveyNewCyclePreview, "already_restarted"> | null,
  confirmedRestartAgain: boolean,
): boolean {
  if (preview === null) return false;
  return !preview.already_restarted || confirmedRestartAgain;
}
