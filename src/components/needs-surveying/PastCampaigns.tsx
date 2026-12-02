"use client";

/**
 * Campaign history (api#714): every graduation year's campaigns, newest first,
 * on the Survey tab's Progress view.
 *
 * Starting a new survey cycle used to make the previous campaign's numbers
 * disappear from the Progress table (it only ever shows the current cycle).
 * The backend now freezes those numbers when the cycle ends; this panel shows
 * them, with the year's current campaign on top computed live.
 *
 * Read-only and on `surveys.progress`, so it renders for students too. Labels
 * are renamed, and campaigns grouped, in the engineer console.
 */
import { useEffect, useState } from "react";

import { clientGet } from "@/lib/api-client";
import { Card } from "@/components/ui/card";
import {
  campaignStateLabel,
  formatCampaignDates,
  formatCampaignRate,
  formatCount,
  groupByYear,
  type CampaignHistoryItem,
} from "./past-campaigns";

const TH = "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-500";
const TD = "px-3 py-2 text-sm text-gray-700 tabular-nums";

export function PastCampaigns() {
  const [items, setItems] = useState<CampaignHistoryItem[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = () => {
      clientGet<CampaignHistoryItem[]>("/survey/campaign-history")
        .then((rows) => {
          if (cancelled) return;
          setItems(rows ?? []);
          setFailed(false);
        })
        .catch(() => {
          if (cancelled) return;
          setItems([]);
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

  return (
    <Card className="mt-4 p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
          Campaign history
        </h2>
        <p className="text-xs text-gray-400">
          Every campaign for every year, newest first. The current one updates
          as replies come in; past ones were saved when their cycle ended.
        </p>
      </div>

      {items === null ? (
        <p className="mt-3 text-sm text-gray-500">Loading campaign history…</p>
      ) : failed ? (
        <p className="mt-3 text-sm text-danger-600" role="alert">
          Couldn&rsquo;t load the campaign history. This is not &ldquo;no
          campaigns&rdquo;; reload to try again.
        </p>
      ) : items.length === 0 ? (
        <p className="mt-3 text-sm text-gray-500">
          No campaigns yet. Once a graduation year is scheduled or sent to, its
          campaigns appear here.
        </p>
      ) : (
        <div className="mt-3 space-y-5">
          {groupByYear(items).map((year) => (
            <section key={year.graduationYear}>
              <h3 className="text-sm font-semibold text-navy-800">
                Class of {year.graduationYear}
              </h3>
              <div className="mt-1 overflow-x-auto">
                <table className="w-full min-w-[56rem] border-collapse">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className={TH}>Campaign</th>
                      <th className={TH}>Dates</th>
                      <th className={TH}>State</th>
                      <th className={`${TH} text-right`}>Sent</th>
                      <th className={`${TH} text-right`}>Opened</th>
                      <th className={`${TH} text-right`}>Filled out</th>
                      <th className={`${TH} text-right`}>Bounced</th>
                      <th className={`${TH} text-right`}>Response rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {year.campaigns.map((c) => (
                      <tr key={c.survey_campaign_id} className="border-b border-gray-100">
                        <td className={`${TD} font-medium text-navy-800`}>{c.label}</td>
                        <td className={`${TD} whitespace-nowrap`}>
                          {formatCampaignDates(c)}
                        </td>
                        <td className={TD}>{campaignStateLabel(c)}</td>
                        <td className={`${TD} text-right`}>{formatCount(c.sent)}</td>
                        <td className={`${TD} text-right`}>{formatCount(c.opened)}</td>
                        <td className={`${TD} text-right`}>{formatCount(c.filled_out)}</td>
                        <td className={`${TD} text-right`}>{formatCount(c.bounced)}</td>
                        <td className={`${TD} text-right font-medium text-navy-800`}>
                          {formatCampaignRate(c.response_rate)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </div>
      )}

      <div className="mt-3 space-y-1 border-t border-gray-200 pt-3 text-xs text-gray-400">
        <p>
          &ldquo;Sent&rdquo; is how many alumni were emailed; &ldquo;Filled
          out&rdquo; is how many of them replied (the Progress table&rsquo;s
          &ldquo;Replied&rdquo;). &ldquo;Bounced&rdquo; counts alumni whose
          email to this campaign permanently bounced. Opens are not tracked, so
          &ldquo;Opened&rdquo; shows a dash.
        </p>
        <p>
          A past campaign&rsquo;s end date is the day its cycle ended (a new
          cycle started, or the campaign was deleted); its numbers are as of
          that day and do not change afterwards.
        </p>
      </div>
    </Card>
  );
}
