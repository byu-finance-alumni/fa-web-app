import { redirect } from "next/navigation";
import { apiGet, ApiError } from "@/lib/api";
import { readAuthContext } from "@/lib/auth-context";
import { AccessCheckError } from "@/components/shared/AccessCheckError";
import { LoadError } from "@/components/shared/LoadError";
import { Topbar } from "@/components/shell/Topbar";
import { CampaignGroupsManager } from "@/components/engineer/CampaignGroupsManager";
import { isEngineer } from "@/constants/roles";
import type {
  CampaignGroupItem,
  CampaignHistoryItem,
} from "@/components/needs-surveying/past-campaigns";

/**
 * Survey campaign groups (api#714). The engineer puts campaigns together — say
 * every year's Dec 2026 re-send — and compares the groups' totals and response
 * rates. Also where a campaign's label is renamed.
 *
 * Engineer-only: gated in engineer/layout.tsx and again here (same pattern as
 * the other engineer pages); the backend enforces `RequireEngineer` on every
 * group route and on the label edit regardless.
 */
export default async function CampaignGroupsPage() {
  const auth = await readAuthContext();
  if (auth.status === "unavailable") {
    return <AccessCheckError status={auth.httpStatus} title="Campaign groups" />;
  }
  const gate = auth.status === "ok" ? auth.ctx : null;
  if (!gate || !isEngineer(gate.roles)) redirect("/dashboard");

  let groups: CampaignGroupItem[] = [];
  let campaigns: CampaignHistoryItem[] = [];
  let error: ApiError | null = null;
  try {
    [groups, campaigns] = await Promise.all([
      apiGet<CampaignGroupItem[]>("/survey/campaign-groups"),
      apiGet<CampaignHistoryItem[]>("/survey/campaign-history"),
    ]);
  } catch (e) {
    error = e instanceof ApiError ? e : new ApiError(0, "Failed to load campaigns.");
  }

  return (
    <>
      <Topbar title="Campaign groups" />
      <main className="flex-1 overflow-auto p-6">
        <p className="mb-4 max-w-3xl text-sm text-gray-500">
          Put survey campaigns together to compare them, for example every
          year&rsquo;s Dec 2026 re-send in one group. Each group shows its
          totals and response rate. The current campaign of each year counts
          live; past campaigns use the numbers saved when their cycle ended.
          Deleting a group never deletes a campaign.
        </p>
        {error ? (
          <LoadError status={error.status} noun="the survey campaigns" />
        ) : (
          <CampaignGroupsManager groups={groups} campaigns={campaigns} />
        )}
      </main>
    </>
  );
}
