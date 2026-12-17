"use server";

import { revalidatePath } from "next/cache";
import { apiGetText, apiPostForm, ApiError } from "@/lib/api";
import type {
  ConferenceAlumniPreview,
  ConferenceAlumniResult,
  ConferenceFriendPreview,
  ConferenceFriendResult,
} from "@/types/conference-import";

/**
 * Server actions for the two conference imports under Manage → Import CSV
 * (fa-web-api #741 Conference, #742 Conference Friends). The backend gates
 * every call (`events.import`, plus `alumni.create` to save friends) and
 * re-parses the re-posted file on save, so nothing here is trusted.
 */

type State<T> = { ok: true; data: T } | { ok: false; error: string };

export type ConferenceKind = "alumni" | "friends";

function fileOnly(formData: FormData): FormData | null {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return null;
  const fd = new FormData();
  fd.append("file", file, file.name);
  return fd;
}

function message(e: unknown, fallback: string): string {
  return e instanceof ApiError ? e.message : fallback;
}

export async function downloadConferenceTemplate(
  kind: ConferenceKind,
): Promise<{ ok: true; csv: string } | { ok: false; error: string }> {
  try {
    const csv = await apiGetText(`/conference-import/${kind}/template`);
    return { ok: true, csv };
  } catch (e) {
    return { ok: false, error: message(e, "Couldn't download the template.") };
  }
}

export async function previewConferenceAlumni(
  formData: FormData,
): Promise<State<ConferenceAlumniPreview>> {
  const fd = fileOnly(formData);
  if (!fd) return { ok: false, error: "Choose a .csv file to check." };
  try {
    const data = await apiPostForm<ConferenceAlumniPreview>(
      "/conference-import/alumni/preview",
      fd,
    );
    return { ok: true, data };
  } catch (e) {
    return { ok: false, error: message(e, "Couldn't read the file. Try again.") };
  }
}

/** Save the Conference import. `apply_anyway_rows` (comma-separated row
 *  numbers) carries the "Apply anyway" ticks; the server recomputes every
 *  name mismatch itself, so the list can only override, never hide one. */
export async function commitConferenceAlumni(
  formData: FormData,
): Promise<State<ConferenceAlumniResult>> {
  const fd = fileOnly(formData);
  if (!fd) return { ok: false, error: "Choose a .csv file to import." };
  const applyAnyway = formData.get("apply_anyway_rows");
  if (typeof applyAnyway === "string" && applyAnyway.trim()) {
    fd.append("apply_anyway_rows", applyAnyway.trim());
  }
  try {
    const data = await apiPostForm<ConferenceAlumniResult>(
      "/conference-import/alumni",
      fd,
    );
    revalidatePath("/events");
    return { ok: true, data };
  } catch (e) {
    return { ok: false, error: message(e, "Import failed. Try again.") };
  }
}

export async function previewConferenceFriends(
  formData: FormData,
): Promise<State<ConferenceFriendPreview>> {
  const fd = fileOnly(formData);
  if (!fd) return { ok: false, error: "Choose a .csv file to check." };
  try {
    const data = await apiPostForm<ConferenceFriendPreview>(
      "/conference-import/friends/preview",
      fd,
    );
    return { ok: true, data };
  } catch (e) {
    return { ok: false, error: message(e, "Couldn't read the file. Try again.") };
  }
}

export async function commitConferenceFriends(
  formData: FormData,
): Promise<State<ConferenceFriendResult>> {
  const fd = fileOnly(formData);
  if (!fd) return { ok: false, error: "Choose a .csv file to import." };
  try {
    const data = await apiPostForm<ConferenceFriendResult>(
      "/conference-import/friends",
      fd,
    );
    revalidatePath("/events");
    revalidatePath("/friends");
    return { ok: true, data };
  } catch (e) {
    return { ok: false, error: message(e, "Import failed. Try again.") };
  }
}
