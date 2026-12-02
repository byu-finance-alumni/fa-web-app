"use client";

/**
 * Campaign groups on the Survey tab's Progress view: one box per group an
 * engineer made in Engineer → Campaign groups, each a copy of the Campaign
 * Progress table above it (Jake, 2026-12-02 — replaces the "Campaign history"
 * panel).
 *
 * Reads `GET /survey/campaign-groups/progress`, which is on the read-only
 * progress gate (students included) and returns every row already computed:
 * a live campaign with the Progress table's own code, a past one as saved when
 * its cycle ended. A dash is a number that was not saved for that campaign
 * (campaigns that ended before the full row was kept), never a 0.
 *
 * Read-only by construction, like `CampaignProgressTable`: no hovers (those
 * fetch a year's CURRENT cycle, which is the wrong campaign for a past row),
 * no exports, no controls. Grouping is edited only in the engineer console.
 */
import Link from "next/link";
import { useEffect, useState } from "react";

import { clientGet } from "@/lib/api-client";
import { Card } from "@/components/ui/card";
import { formatFillTime, formatRate } from "./campaign-progress";
import {
  formatGroupCount,
  groupRowRate,
  groupRowStatus,
  sortGroupsNewestFirst,
  type CampaignGroupProgress,
  type CampaignGroupProgressRow,
  type CampaignGroupProgressTotals,
} from "./campaign-group-boxes";

const TH = "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-500";
const TD = "px-3 py-2 text-sm text-gray-700 tabular-nums";
const H2 = "text-sm font-semibold uppercase tracking-wide text-gray-500";

export function CampaignGroupBoxes({ isEngineer = false }: { isEngineer?: boolean }) {
  const [groups, setGroups] = useState<CampaignGroupProgress[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = () => {
      clientGet<CampaignGroupProgress[]>("/survey/campaign-groups/progress")
        .then((rows) => {
          if (cancelled) return;
          setGroups(sortGroupsNewestFirst(rows ?? []));
          setFailed(false);
        })
        .catch(() => {
          if (cancelled) return;
          setGroups([]);
          setFailed(true);
        });
    };
    load();
    // A new cycle, a delete or a send changes what is live / frozen.
    window.addEventListener("survey:schedules-changed", load);
    return () => {
      cancelled = true;
      window.removeEventListener("survey:schedules-changed", load);
    };
  }, []);

  if (groups === null) {
    return (
      <Card className="mt-4 p-5">
        <p className="text-sm text-gray-500">Loading campaign groups…</p>
      </Card>
    );
  }
  if (failed) {
    return (
      <Card className="mt-4 p-5" role="alert">
        <h2 className={H2}>Campaign groups</h2>
        <p className="mt-2 text-sm text-danger-600">
          Couldn&rsquo;t load the campaign groups. This is not &ldquo;no
          groups&rdquo;; reload to try again.
        </p>
      </Card>
    );
  }
  if (groups.length === 0) {
    return <CampaignGroupsEmpty isEngineer={isEngineer} />;
  }
  return (
    <>
      {groups.map((g) => (
        <CampaignGroupBox key={g.survey_campaign_group_id} group={g} />
      ))}
    </>
  );
}

export function CampaignGroupsEmpty({ isEngineer }: { isEngineer: boolean }) {
  return (
    <Card className="mt-4 p-5">
      <h2 className={H2}>Campaign groups</h2>
      <p className="mt-2 text-sm text-gray-500">
        No campaign groups yet.
        {isEngineer ? (
          <>
            {" "}
            Make one in{" "}
            <Link
              href="/engineer/campaign-groups"
              className="font-medium text-brand-blue-600 hover:text-brand-blue-500 hover:underline"
            >
              Engineer → Campaign groups
            </Link>
            .
          </>
        ) : null}
      </p>
    </Card>
  );
}

/** One group, as a copy of the Campaign Progress table. */
export function CampaignGroupBox({ group }: { group: CampaignGroupProgress }) {
  return (
    <ProgressBox
      title={group.name}
      note="Current campaigns update live; past ones are as of the day their cycle ended."
      rows={group.rows}
      totals={group.totals}
      emptyText="No campaigns in this group yet."
    />
  );
}

/**
 * A boxed copy of the Campaign Progress table: Year + Status rows and an "All
 * years" total. Shared by the group boxes and the previous-round boxes
 * (`CampaignRoundBoxes`) so the two can never differ in columns or format.
 */
export function ProgressBox({
  title,
  note,
  rows,
  totals,
  emptyText,
}: {
  title: string;
  note: string;
  rows: CampaignGroupProgressRow[];
  totals: CampaignGroupProgressTotals;
  emptyText: string;
}) {
  return (
    <Card className="mt-4 p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className={H2}>{title}</h2>
        <p className="text-xs text-gray-400">{note}</p>
      </div>

      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-gray-500">{emptyText}</p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[64rem] border-collapse">
            <thead>
              <tr className="border-b border-gray-200">
                <th className={TH}>Year</th>
                <th className={TH}>Status</th>
                <th className={`${TH} text-right`}>Emailed</th>
                <th className={`${TH} text-right`}>Replied</th>
                <th className={`${TH} text-right`}>Looks good</th>
                <th className={`${TH} text-right`}>Rate</th>
                <th className={`${TH} text-right`}>Median time to complete</th>
                <th className={`${TH} text-right`}>No reply yet</th>
                <th className={`${TH} text-right`}>To review</th>
                <th className={`${TH} text-right`}>Applied</th>
                <th className={`${TH} text-right`}>Rejected</th>
                <th className={`${TH} text-right`}>Needs follow-up</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.survey_campaign_id} className="border-b border-gray-100">
                  {/* Two campaigns of one year can sit in a group; the label
                      on hover says which one this is. */}
                  <td className={`${TD} font-medium text-navy-800`} title={r.label}>
                    {r.graduation_year}
                  </td>
                  <td className={`${TD} capitalize`}>{groupRowStatus(r)}</td>
                  <td className={`${TD} text-right`}>{formatGroupCount(r.recipients)}</td>
                  <td className={`${TD} text-right`}>{formatGroupCount(r.replied)}</td>
                  <td className={`${TD} text-right`}>{formatGroupCount(r.confirmed)}</td>
                  <td className={`${TD} text-right font-medium text-navy-800`}>
                    {formatRate(groupRowRate(r))}
                  </td>
                  <td className={`${TD} whitespace-nowrap text-right`}>
                    {formatFillTime(r.median_fill_seconds)}
                  </td>
                  <td className={`${TD} text-right`}>{formatGroupCount(r.no_reply_yet)}</td>
                  <td className={`${TD} text-right`}>
                    {r.awaiting_review !== null && r.awaiting_review > 0 ? (
                      <span className="font-semibold text-navy-800">
                        {r.awaiting_review.toLocaleString()}
                      </span>
                    ) : (
                      formatGroupCount(r.awaiting_review)
                    )}
                  </td>
                  <td className={`${TD} text-right`}>{formatGroupCount(r.applied)}</td>
                  <td className={`${TD} text-right`}>{formatGroupCount(r.rejected)}</td>
                  <td className={`${TD} text-right`}>{formatGroupCount(r.non_responders)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-gray-300">
                <td className={`${TD} font-semibold text-navy-800`} colSpan={2}>
                  All years
                </td>
                <td className={`${TD} text-right font-semibold`}>
                  {formatGroupCount(totals.recipients)}
                </td>
                <td className={`${TD} text-right font-semibold`}>
                  {formatGroupCount(totals.replied)}
                </td>
                <td className={`${TD} text-right font-semibold`}>
                  {formatGroupCount(totals.confirmed)}
                </td>
                <td className={`${TD} text-right font-semibold text-navy-800`}>
                  {formatRate(groupRowRate(totals))}
                </td>
                {/* No group median: a median of medians is true of no cohort. */}
                <td className={`${TD} text-right font-semibold`}>
                  {formatFillTime(null)}
                </td>
                <td className={`${TD} text-right font-semibold`}>
                  {formatGroupCount(totals.no_reply_yet)}
                </td>
                <td className={`${TD} text-right font-semibold`}>
                  {formatGroupCount(totals.awaiting_review)}
                </td>
                <td className={`${TD} text-right font-semibold`}>
                  {formatGroupCount(totals.applied)}
                </td>
                <td className={`${TD} text-right font-semibold`}>
                  {formatGroupCount(totals.rejected)}
                </td>
                <td className={`${TD} text-right font-semibold`}>
                  {formatGroupCount(totals.non_responders)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </Card>
  );
}
