/**
 * Pure helpers for the conference imports (fa-web-api #741 / #742). Kept out
 * of the wizard so they are unit-testable in Node.
 */

import type {
  ConferenceAlumniRow,
  ConferenceFriendRow,
} from "@/types/conference-import";

/** Plain-text status label for an alumni preview row. */
export function alumniStatusLabel(status: string): string {
  switch (status) {
    case "ready":
      return "Will be added";
    case "name_mismatch":
      return "Name doesn't match";
    case "unknown_net_id":
      return "Net ID not found";
    case "already_attending":
      return "Already attending";
    case "duplicate":
      return "Repeated row";
    case "error":
      return "Can't import";
    default:
      return status;
  }
}

/** Plain-text status label for a friends preview row. */
export function friendStatusLabel(row: ConferenceFriendRow): string {
  switch (row.status) {
    case "new_friend":
      return row.same_as_row != null
        ? `New friend (same as row ${row.same_as_row})`
        : "New friend";
    case "existing_friend":
      return `Existing friend ${row.friend_id ?? ""}`.trim();
    case "already_attending":
      return "Already attending";
    case "duplicate":
      return "Repeated row";
    case "existing_alumnus":
      return "Email belongs to an alum";
    case "error":
      return "Rejected";
    default:
      return row.status;
  }
}

/** Is this friends row going to be written? */
export const friendWillImport = (row: ConferenceFriendRow): boolean =>
  row.status === "new_friend" || row.status === "existing_friend";

/** The tone a status reads in (text colour only, no icons). */
export function statusTone(
  status: string,
): "success" | "warning" | "danger" | "muted" {
  if (status === "ready" || status === "new_friend" || status === "existing_friend")
    return "success";
  if (status === "name_mismatch" || status === "existing_alumnus") return "warning";
  if (status === "error" || status === "unknown_net_id") return "danger";
  return "muted";
}

/**
 * How many alumni rows the Import button will actually add: every `ready`
 * row plus each `name_mismatch` row whose "Apply anyway" is ticked. The same
 * rule the server applies, so the button never promises more than it saves.
 */
export function alumniWillAdd(
  rows: readonly ConferenceAlumniRow[],
  applyAnyway: ReadonlySet<number>,
): number {
  return rows.filter(
    (r) =>
      r.status === "ready" ||
      (r.status === "name_mismatch" && applyAnyway.has(r.row)),
  ).length;
}

/** `apply_anyway_rows` form value: ticked row numbers that are still name
 *  mismatches, ascending, comma-separated. */
export function applyAnywayValue(
  rows: readonly ConferenceAlumniRow[],
  applyAnyway: ReadonlySet<number>,
): string {
  return rows
    .filter((r) => r.status === "name_mismatch" && applyAnyway.has(r.row))
    .map((r) => r.row)
    .sort((a, b) => a - b)
    .join(",");
}
