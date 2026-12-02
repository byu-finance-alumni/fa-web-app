"use client";

/**
 * Engineer-only campaign groups (api#714): create / rename / delete a group,
 * add / remove campaigns, and read each group's totals and response rate side
 * by side. Below the groups, every campaign with its editable label.
 *
 * Every write goes through a server action that calls a `RequireEngineer`
 * route; this component only drives the requests and reports results.
 */
import { useState, useTransition } from "react";

import {
  addCampaignToGroup,
  createCampaignGroup,
  deleteCampaignGroup,
  removeCampaignFromGroup,
  renameCampaign,
  renameCampaignGroup,
} from "@/app/(app)/engineer/campaign-groups/actions";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  campaignStateLabel,
  campaignsNotInGroup,
  formatCampaignDates,
  formatCampaignRate,
  formatCount,
  type CampaignGroupItem,
  type CampaignHistoryItem,
} from "@/components/needs-surveying/past-campaigns";

const TH = "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-500";
const TD = "px-3 py-2 text-sm text-gray-700 tabular-nums";

export function CampaignGroupsManager({
  groups,
  campaigns,
}: {
  groups: CampaignGroupItem[];
  campaigns: CampaignHistoryItem[];
}) {
  return (
    <div className="space-y-6">
      <GroupComparison groups={groups} />
      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
          Groups
        </h2>
        {groups.length === 0 ? (
          <Card className="p-6 text-center text-sm text-gray-500">
            No groups yet. Create one below, then add campaigns to it.
          </Card>
        ) : (
          groups.map((g) => (
            <GroupCard
              key={`${g.survey_campaign_group_id}:${g.name}`}
              group={g}
              campaigns={campaigns}
            />
          ))
        )}
        <NewGroupRow />
      </section>
      <AllCampaigns campaigns={campaigns} />
    </div>
  );
}

/** One row per group: the trend view. */
function GroupComparison({ groups }: { groups: CampaignGroupItem[] }) {
  if (groups.length === 0) return null;
  return (
    <Card className="p-5">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
        Compare groups
      </h2>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[44rem] border-collapse">
          <thead>
            <tr className="border-b border-gray-200">
              <th className={TH}>Group</th>
              <th className={`${TH} text-right`}>Campaigns</th>
              <th className={`${TH} text-right`}>Sent</th>
              <th className={`${TH} text-right`}>Opened</th>
              <th className={`${TH} text-right`}>Filled out</th>
              <th className={`${TH} text-right`}>Bounced</th>
              <th className={`${TH} text-right`}>Response rate</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((g) => (
              <tr key={g.survey_campaign_group_id} className="border-b border-gray-100">
                <td className={`${TD} font-medium text-navy-800`}>{g.name}</td>
                <td className={`${TD} text-right`}>{g.totals.campaigns}</td>
                <td className={`${TD} text-right`}>{formatCount(g.totals.sent)}</td>
                <td className={`${TD} text-right`}>{formatCount(g.totals.opened)}</td>
                <td className={`${TD} text-right`}>{formatCount(g.totals.filled_out)}</td>
                <td className={`${TD} text-right`}>{formatCount(g.totals.bounced)}</td>
                <td className={`${TD} text-right font-medium text-navy-800`}>
                  {formatCampaignRate(g.totals.response_rate)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-gray-400">
        A group&rsquo;s response rate is its total filled out over its total
        sent, not an average of its campaigns&rsquo; rates. Opens are not
        tracked, so &ldquo;Opened&rdquo; shows a dash.
      </p>
    </Card>
  );
}

function GroupCard({
  group,
  campaigns,
}: {
  group: CampaignGroupItem;
  campaigns: CampaignHistoryItem[];
}) {
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState(group.name);
  const [pick, setPick] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const available = campaignsNotInGroup(campaigns, group);
  const gid = group.survey_campaign_group_id;
  const nameDirty = name.trim() !== "" && name.trim() !== group.name;

  function act(fn: () => Promise<{ error?: string } | null>, ok: string, after?: () => void) {
    startTransition(async () => {
      const res = await fn();
      if (res?.error) toast.error(res.error);
      else {
        toast.success(ok);
        after?.();
      }
    });
  }

  return (
    <Card className="p-4">
      <div className="flex flex-wrap items-end gap-2">
        <label className="block min-w-[16rem] flex-1">
          <Label className="mb-1">Group name</Label>
          <Input value={name} maxLength={120} onChange={(e) => setName(e.target.value)} />
        </label>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          disabled={!nameDirty || pending}
          onClick={() => act(() => renameCampaignGroup(gid, name.trim()), "Group renamed.")}
        >
          Rename
        </Button>
        {confirmDelete ? (
          <>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              disabled={pending}
              onClick={() => act(() => deleteCampaignGroup(gid), `Deleted ${group.name}.`)}
            >
              Yes, delete group
            </Button>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={pending}
              onClick={() => setConfirmDelete(false)}
            >
              Keep it
            </Button>
          </>
        ) : (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={pending}
            onClick={() => setConfirmDelete(true)}
            className="border-danger-600/40 text-danger-600 hover:bg-danger-50"
          >
            Delete group
          </Button>
        )}
      </div>

      {group.campaigns.length === 0 ? (
        <p className="mt-3 text-sm text-gray-500">No campaigns in this group yet.</p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[56rem] border-collapse">
            <thead>
              <tr className="border-b border-gray-200">
                <th className={TH}>Campaign</th>
                <th className={TH}>Dates</th>
                <th className={`${TH} text-right`}>Sent</th>
                <th className={`${TH} text-right`}>Filled out</th>
                <th className={`${TH} text-right`}>Bounced</th>
                <th className={`${TH} text-right`}>Response rate</th>
                <th className={TH}>
                  <span className="sr-only">Remove</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {group.campaigns.map((c) => (
                <tr key={c.survey_campaign_id} className="border-b border-gray-100">
                  <td className={`${TD} font-medium text-navy-800`}>
                    {c.label}
                    {c.live ? <span className="ml-2 text-xs text-gray-500">(current)</span> : null}
                  </td>
                  <td className={`${TD} whitespace-nowrap`}>{formatCampaignDates(c)}</td>
                  <td className={`${TD} text-right`}>{formatCount(c.sent)}</td>
                  <td className={`${TD} text-right`}>{formatCount(c.filled_out)}</td>
                  <td className={`${TD} text-right`}>{formatCount(c.bounced)}</td>
                  <td className={`${TD} text-right`}>{formatCampaignRate(c.response_rate)}</td>
                  <td className={`${TD} text-right`}>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      disabled={pending}
                      onClick={() =>
                        act(
                          () => removeCampaignFromGroup(gid, c.survey_campaign_id),
                          `Removed ${c.label}.`,
                        )
                      }
                    >
                      Remove
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-gray-300">
                <td className={`${TD} font-semibold text-navy-800`} colSpan={2}>
                  Group total
                </td>
                <td className={`${TD} text-right font-semibold`}>
                  {formatCount(group.totals.sent)}
                </td>
                <td className={`${TD} text-right font-semibold`}>
                  {formatCount(group.totals.filled_out)}
                </td>
                <td className={`${TD} text-right font-semibold`}>
                  {formatCount(group.totals.bounced)}
                </td>
                <td className={`${TD} text-right font-semibold text-navy-800`}>
                  {formatCampaignRate(group.totals.response_rate)}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-end gap-2">
        <label className="block min-w-[20rem]">
          <Label className="mb-1">Add a campaign</Label>
          <Select value={pick} onChange={(e) => setPick(e.target.value)} disabled={pending}>
            <option value="">
              {available.length === 0 ? "Every campaign is already in this group" : "Choose a campaign"}
            </option>
            {available.map((c) => (
              <option key={c.survey_campaign_id} value={String(c.survey_campaign_id)}>
                {c.label}
              </option>
            ))}
          </Select>
        </label>
        <Button
          type="button"
          size="sm"
          disabled={!pick || pending}
          onClick={() =>
            act(() => addCampaignToGroup(gid, Number(pick)), "Campaign added.", () => setPick(""))
          }
        >
          Add
        </Button>
      </div>
    </Card>
  );
}

function NewGroupRow() {
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState("");

  function create() {
    const trimmed = name.trim();
    if (!trimmed) return;
    startTransition(async () => {
      const res = await createCampaignGroup(trimmed);
      if (res?.error) toast.error(res.error);
      else {
        toast.success("Group created.");
        setName("");
      }
    });
  }

  return (
    <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50 p-4">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
        New group
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <Input
          className="max-w-sm"
          placeholder="e.g. Dec 2026 re-sends"
          value={name}
          maxLength={120}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") create();
          }}
        />
        <Button type="button" size="sm" onClick={create} disabled={!name.trim() || pending}>
          {pending ? "Creating…" : "Create group"}
        </Button>
      </div>
    </div>
  );
}

/** Every campaign, with its label editable. */
function AllCampaigns({ campaigns }: { campaigns: CampaignHistoryItem[] }) {
  return (
    <Card className="p-5">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
        All campaigns
      </h2>
      <p className="mt-1 text-xs text-gray-400">
        Rename a campaign so it is easy to tell apart. Clear the name and save
        to go back to the automatic one.
      </p>
      {campaigns.length === 0 ? (
        <p className="mt-3 text-sm text-gray-500">No campaigns yet.</p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[60rem] border-collapse">
            <thead>
              <tr className="border-b border-gray-200">
                <th className={TH}>Name</th>
                <th className={TH}>Year</th>
                <th className={TH}>Dates</th>
                <th className={TH}>State</th>
                <th className={`${TH} text-right`}>Sent</th>
                <th className={`${TH} text-right`}>Filled out</th>
                <th className={`${TH} text-right`}>Rate</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((c) => (
                // Keyed on the label too, so the field resets to what the server saved.
                <CampaignRow key={`${c.survey_campaign_id}:${c.label}`} campaign={c} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

function CampaignRow({ campaign }: { campaign: CampaignHistoryItem }) {
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();
  const [label, setLabel] = useState(campaign.label);
  const dirty = label.trim() !== campaign.label;

  function save() {
    if (!dirty) return;
    startTransition(async () => {
      const res = await renameCampaign(campaign.survey_campaign_id, label);
      if (res?.error) toast.error(res.error);
      else toast.success("Campaign renamed.");
    });
  }

  return (
    <tr className="border-b border-gray-100">
      <td className={TD}>
        <div className="flex items-center gap-2">
          <Input
            aria-label={`Name for ${campaign.label}`}
            value={label}
            maxLength={120}
            onChange={(e) => setLabel(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") save();
            }}
            className="min-w-[18rem]"
          />
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={save}
            disabled={!dirty || pending}
          >
            Save
          </Button>
        </div>
      </td>
      <td className={TD}>{campaign.graduation_year}</td>
      <td className={`${TD} whitespace-nowrap`}>{formatCampaignDates(campaign)}</td>
      <td className={TD}>{campaignStateLabel(campaign)}</td>
      <td className={`${TD} text-right`}>{formatCount(campaign.sent)}</td>
      <td className={`${TD} text-right`}>{formatCount(campaign.filled_out)}</td>
      <td className={`${TD} text-right`}>{formatCampaignRate(campaign.response_rate)}</td>
    </tr>
  );
}
