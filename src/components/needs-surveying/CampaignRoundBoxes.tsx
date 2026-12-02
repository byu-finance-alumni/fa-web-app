"use client";

/**
 * Previous campaigns "pushed down" under the Campaign Progress table (Jake,
 * 2026-12-02): when a new cycle starts, the old Progress table moves down
 * here as its own box, one box per round — the campaigns whose cycle ended on
 * the same day — newest round first, in exactly the Progress table's format.
 * Needs no engineer groups; the group boxes stay below these.
 *
 * Reads `GET /survey/campaign-rounds/progress` (read-only progress gate,
 * students included; numbers only). With no ended campaigns it renders
 * NOTHING — no empty box.
 */
import { useEffect, useState } from "react";

import { clientGet } from "@/lib/api-client";
import { Card } from "@/components/ui/card";
import { ProgressBox } from "./CampaignGroupBoxes";
import {
  roundTitle,
  sortRoundsNewestFirst,
  type CampaignRoundProgress,
} from "./campaign-group-boxes";

export function CampaignRoundBoxes() {
  const [rounds, setRounds] = useState<CampaignRoundProgress[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = () => {
      clientGet<CampaignRoundProgress[]>("/survey/campaign-rounds/progress")
        .then((rows) => {
          if (cancelled) return;
          setRounds(sortRoundsNewestFirst(rows ?? []));
          setFailed(false);
        })
        .catch(() => {
          if (cancelled) return;
          setRounds([]);
          setFailed(true);
        });
    };
    load();
    // A new cycle or a delete ends a campaign and adds a round.
    window.addEventListener("survey:schedules-changed", load);
    return () => {
      cancelled = true;
      window.removeEventListener("survey:schedules-changed", load);
    };
  }, []);

  if (failed) {
    return (
      <Card className="mt-4 p-5" role="alert">
        <p className="text-sm text-danger-600">
          Couldn&rsquo;t load the previous campaigns. Reload to try again.
        </p>
      </Card>
    );
  }
  return <CampaignRoundBoxList rounds={rounds ?? []} />;
}

/** The boxes themselves; nothing at all when no campaign has ended. */
export function CampaignRoundBoxList({ rounds }: { rounds: CampaignRoundProgress[] }) {
  if (rounds.length === 0) return null;
  return (
    <>
      {rounds.map((r) => (
        <ProgressBox
          key={r.ended_on}
          title={roundTitle(r.ended_on)}
          note="As of the day the cycle ended."
          rows={r.rows}
          totals={r.totals}
          emptyText=""
        />
      ))}
    </>
  );
}
