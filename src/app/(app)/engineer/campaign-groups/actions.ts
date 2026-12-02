"use server";

import { revalidatePath } from "next/cache";
import { apiDelete, apiPatch, apiPost, ApiError } from "@/lib/api";

type Result = { error?: string } | null;

/**
 * Campaign-group actions (api#714). Engineer only — the backend enforces
 * `RequireEngineer` on every one of these routes; the page gate is UX only.
 * Each mutation revalidates the page so the totals are re-read.
 */

const PAGE = "/engineer/campaign-groups";

async function run(fn: () => Promise<unknown>, fallback: string): Promise<Result> {
  try {
    await fn();
  } catch (e) {
    return { error: e instanceof ApiError ? e.message : fallback };
  }
  revalidatePath(PAGE);
  return null;
}

export async function createCampaignGroup(name: string): Promise<Result> {
  return run(() => apiPost("/survey/campaign-groups", { name }), "Couldn't create the group.");
}

export async function renameCampaignGroup(groupId: number, name: string): Promise<Result> {
  return run(
    () => apiPatch(`/survey/campaign-groups/${groupId}`, { name }),
    "Couldn't rename the group.",
  );
}

export async function deleteCampaignGroup(groupId: number): Promise<Result> {
  return run(() => apiDelete(`/survey/campaign-groups/${groupId}`), "Couldn't delete the group.");
}

export async function addCampaignToGroup(
  groupId: number,
  campaignId: number,
): Promise<Result> {
  return run(
    () =>
      apiPost(`/survey/campaign-groups/${groupId}/campaigns`, {
        survey_campaign_id: campaignId,
      }),
    "Couldn't add the campaign.",
  );
}

export async function removeCampaignFromGroup(
  groupId: number,
  campaignId: number,
): Promise<Result> {
  return run(
    () => apiDelete(`/survey/campaign-groups/${groupId}/campaigns/${campaignId}`),
    "Couldn't remove the campaign.",
  );
}

/** Rename a campaign. An empty label puts the default back. */
export async function renameCampaign(campaignId: number, label: string): Promise<Result> {
  const trimmed = label.trim();
  return run(
    () =>
      apiPatch(`/survey/campaign-history/${campaignId}`, {
        label: trimmed === "" ? null : trimmed,
      }),
    "Couldn't rename the campaign.",
  );
}
