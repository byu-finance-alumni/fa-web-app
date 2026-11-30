/**
 * The "something is waiting" count on the console's Submissions tab
 * (Jake, 2026-08-07).
 *
 * The review queue lives one click away, so a queue with three submissions in it
 * looks exactly like an empty one until someone thinks to go and check. The
 * badge is the only thing on this screen that says there is work without being
 * asked — which is also why it has to be silent when there ISN'T any: a circle
 * showing "0" is present on every visit, and a badge that is always there is a
 * badge nobody reads.
 *
 * The pure parts live here so a test can pin them without a DOM, like
 * `held-out.ts` and `campaign-progress.ts` next door. The COUNT itself is not
 * fetched here — it is derived from the very array the Submissions panel
 * renders (see `usePendingSubmissions`), because a badge that counts its own
 * separate request is a badge that can disagree with the list underneath it.
 */

import type { components } from "@/types/api.gen";

type SurveyApplyRequest = components["schemas"]["SurveyApplyRequest"];

/**
 * The largest number the circle prints. Beyond it the badge reads "99+" so the
 * shape stays a glanceable dot rather than growing into a figure. Nothing is
 * lost: the exact number is in the tab's accessible name, and the panel's own
 * "N to review" badge spells it out in full.
 *
 * One graduation year's queue realistically never gets near this.
 */
export const PENDING_BADGE_MAX = 99;

/**
 * How many submissions are waiting, from the list the panel renders.
 *
 * `null` means "not known yet" — the fetch hasn't resolved — and is deliberately
 * NOT flattened to 0 here. The two are different claims and the badge treats
 * them differently: unknown shows nothing yet, zero shows nothing ever.
 */
export function pendingReviewCount(
  items: readonly unknown[] | null | undefined,
): number | null {
  return items ? items.length : null;
}

/**
 * What the circle prints — empty string when there must be no circle at all.
 *
 * Both the loading state and a genuinely empty queue return "", so the badge
 * cannot flash a wrong number on the way in or linger at zero on the way out.
 */
export function pendingBadgeText(count: number | null): string {
  if (count === null || count <= 0) return "";
  return count > PENDING_BADGE_MAX ? `${PENDING_BADGE_MAX}+` : String(count);
}

/**
 * The tab's accessible name.
 *
 * A bare number next to a word is meaningless read aloud — "Submissions, 3"
 * could be a position in a list or a shortcut key. The count is announced as
 * what it is, and the badge itself is hidden from the accessibility tree so it
 * is never read twice. With nothing waiting the name is just the tab.
 */
export function submissionsTabLabel(count: number | null): string {
  return tabCountLabel("Submissions", count);
}

/** Any console tab's accessible name with its waiting count (#958, api#696). */
export function tabCountLabel(label: string, count: number | null): string {
  if (count === null || count <= 0) return label;
  return `${label}, ${count.toLocaleString()} waiting for review`;
}

/**
 * One row of the graduation-year picker (#856): "2020 (14)" when that year has
 * submissions waiting for review, just "2020" when it has none.
 *
 * The number is the same count the Submissions tab badges — the backend's
 * `pending_review` counts exactly the rows the review queue lists, and the
 * console overwrites the selected year's figure with the live queue length as
 * rows are applied or rejected — so the picker and the badge cannot disagree.
 * Zero prints nothing, for the same reason the badge is silent at zero.
 */
export function yearOptionLabel(
  year: number,
  pending: number | null | undefined,
): string {
  return pending && pending > 0
    ? `${year} (${pending.toLocaleString()})`
    : String(year);
}

/**
 * The alum's "Anything else you'd like to share?" comment on a submission
 * (#890), or `null` when there is none to show.
 *
 * `comments` is missing altogether on every submission made before the box
 * existed (and from an API that predates it), and `null` when the alum left it
 * blank — both read as "no comment", so a card never shows an empty quote.
 * Whatever comes back is rendered as plain text, never as HTML.
 */
export function submissionComment(item: {
  comments?: string | null;
}): string | null {
  const text = (item.comments ?? "").trim();
  return text === "" ? null : text;
}

/**
 * The line a card shows when the submission changes no field.
 *
 * "Confirmed, nothing changed" was right while a field-less row could only be a
 * confirmation or a photo. A comment on its own now stages one too (#890), and
 * calling that a confirmation would misdescribe what the alum sent.
 */
export function noChangesText(hasComment: boolean): string {
  return hasComment ? "No changes to their details." : "Confirmed, nothing changed.";
}

/**
 * Shown on a card whose Apply was refused because the submission changed after
 * the queue was loaded (fa-web-api #657) — the alum sent a second answer, which
 * merged into this one (#655). The server's own message is preferred; this is
 * the fallback when a 409 arrives without one.
 */
export const PENDING_STALE_MESSAGE =
  "This submission was updated after you opened it. Reload to see the latest answers.";

/**
 * The Apply body (fa-web-api #657). `expected_submitted_at` is ALWAYS the
 * `submitted_at` this card was rendered from, sent back untouched: the server
 * compares it with the row and answers 409 instead of applying answers the
 * reviewer never saw.
 */
export function applyRequestBody(item: {
  submitted_at: string;
}): SurveyApplyRequest {
  return { expected_submitted_at: item.submitted_at };
}

/**
 * The message to pin on a card when Apply failed because the submission is
 * stale (a 409), or `null` for any other failure, which stays a plain error
 * toast.
 */
export function staleApplyMessage(
  status: number | undefined,
  message: string | undefined,
): string | null {
  if (status !== 409) return null;
  const text = (message ?? "").trim();
  return text === "" || /^Request failed/.test(text) ? PENDING_STALE_MESSAGE : text;
}
