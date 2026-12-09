"use client";

/**
 * "Start new cycle for all years" (Jake, 2026-12-02): the bulk version of the
 * per-year "Start new survey cycle" button. "Schedule all years" only moves the
 * date of each year's CURRENT campaign, so anyone already emailed in it is
 * skipped; a re-send to the whole cohort needs a new cycle per year, and
 * clicking through every year by hand was too slow.
 *
 * No new backend: it reads each scheduled year's `new-cycle/preview` (the same
 * counts the per-year confirm shows), then calls the existing per-year
 * `new-cycle` endpoint one year at a time. Each call freezes that year's old
 * campaign numbers first (api#714). Years whose preview would email nobody are
 * left alone. Text-only: no icons in new UI.
 *
 * api#736: a second press restarted every year AGAIN (abandoning the reminders
 * of the cycle just started and re-sending the first survey). Years the preview
 * marks `already_restarted` are now skipped and listed, the run is guarded
 * against a double click, and this button never sends `force` — the server
 * refuses a restart within 14 days with a 409, which is reported as skipped.
 */
import { useCallback, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/Toast";
import { ApiClientError, clientGet, clientPostJson } from "@/lib/api-client";
import type { components } from "@/types/api.gen";

import { formatRestartDate, planBulkNewCycle } from "./bulk-new-cycle";

type SurveyScheduleItem = components["schemas"]["SurveyScheduleItem"];
type SurveyNewCyclePreview = components["schemas"]["SurveyNewCyclePreview"];
type SurveyNewCycleRequest = components["schemas"]["SurveyNewCycleRequest"];

/** Tomorrow as a local `YYYY-MM-DD`: today's send has usually already run. */
function tomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function todayIso(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function yearsLabel(n: number): string {
  return n === 1 ? "1 year" : `${n} years`;
}

export function SurveyBulkNewCycle() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState("");
  const [previews, setPreviews] = useState<SurveyNewCyclePreview[] | null>(
    null,
  );
  const [loadError, setLoadError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(0);
  // Set synchronously on the first click so a double click cannot start a
  // second run before React re-renders the disabled button (api#736).
  const runningRef = useRef(false);

  const load = useCallback(async () => {
    setPreviews(null);
    setLoadError(null);
    try {
      const schedules =
        (await clientGet<SurveyScheduleItem[]>("/survey/schedules")) ?? [];
      const years = Array.from(
        new Set(schedules.map((s) => s.graduation_year)),
      );
      const rows = await Promise.all(
        years.map((y) =>
          clientGet<SurveyNewCyclePreview>(
            `/survey/schedules/${y}/new-cycle/preview`,
          ),
        ),
      );
      setPreviews(rows);
    } catch (err) {
      setLoadError(
        err instanceof ApiClientError && err.message
          ? err.message
          : "Couldn't load the counts.",
      );
    }
  }, []);

  const openDialog = () => {
    setDate(tomorrowIso());
    setDone(0);
    setOpen(true);
    void load();
  };

  const plan = previews ? planBulkNewCycle(previews) : null;

  const run = async () => {
    if (!plan || !date || running || runningRef.current) return;
    runningRef.current = true;
    setRunning(true);
    setDone(0);
    const failed: number[] = [];
    // Refused by the server because the year was restarted in the last 14 days
    // (someone else pressed it since this dialog loaded). Never forced here.
    const refused: number[] = [];
    // One year at a time: each call is its own transaction (freeze old numbers,
    // advance the cycle), so a failure on one year never half-applies another.
    for (const p of plan.years) {
      try {
        const body: SurveyNewCycleRequest = { start_date: date, force: false };
        await clientPostJson<SurveyScheduleItem>(
          `/survey/schedules/${p.graduation_year}/new-cycle`,
          body,
        );
      } catch (err) {
        if (err instanceof ApiClientError && err.status === 409) {
          refused.push(p.graduation_year);
        } else {
          failed.push(p.graduation_year);
        }
      }
      setDone((n) => n + 1);
    }
    runningRef.current = false;
    setRunning(false);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("survey:schedules-changed"));
    }
    const started = plan.years.length - failed.length - refused.length;
    const refusedNote =
      refused.length > 0
        ? ` Skipped (already restarted in the last 14 days): ${refused.join(", ")}.`
        : "";
    if (failed.length === 0) {
      setOpen(false);
      toast.success(
        `Started a new survey cycle for ${yearsLabel(started)}. Emails go out on ` +
          `${formatDate(date)} at the daily send.${refusedNote}`,
      );
    } else {
      toast.error(
        `These years did not start: ${failed.join(", ")}. The rest did. ` +
          `Use the per-year button for the ones listed.${refusedNote}`,
      );
      void load();
    }
  };

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        size="lg"
        onClick={openDialog}
        aria-haspopup="dialog"
      >
        Start new cycle for all years
      </Button>

      <Dialog
        open={open}
        onOpenChange={(o) => {
          if (!running) setOpen(o);
        }}
      >
        <DialogContent title="Start a new survey cycle for every year">
          <DialogBody className="space-y-3 text-sm text-gray-600">
            {loadError ? (
              <p className="text-red-700">{loadError}</p>
            ) : plan === null ? (
              <p>Loading the counts for every year…</p>
            ) : plan.years.length === 0 ? (
              <>
                <p>
                  {plan.alreadyRestarted.length > 0
                    ? "Every scheduled year was already restarted in the last 14 days or has nobody left to email. Nothing to start."
                    : "No scheduled year has anyone left to email."}
                </p>
                <AlreadyRestartedList years={plan.alreadyRestarted} />
              </>
            ) : (
              <>
                <p className="font-medium text-gray-900">
                  This starts a new cycle for {yearsLabel(plan.years.length)}{" "}
                  and emails about{" "}
                  <span className="tabular-nums">
                    {plan.totalPeople.toLocaleString()}
                  </span>{" "}
                  people, then reminds anyone who hasn&apos;t replied after 1
                  and 2 weeks. Anyone who replied in the last year is left out.
                  It can&apos;t be undone.
                </p>
                <div className="max-h-56 overflow-y-auto rounded-md border border-gray-200">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-200 text-left text-xs uppercase tracking-wide text-gray-500">
                        <th className="px-3 py-1.5">Year</th>
                        <th className="px-3 py-1.5 text-right">Will email</th>
                      </tr>
                    </thead>
                    <tbody>
                      {plan.years.map((p) => (
                        <tr
                          key={p.graduation_year}
                          className="border-b border-gray-100"
                        >
                          <td className="px-3 py-1.5">{p.graduation_year}</td>
                          <td className="px-3 py-1.5 text-right tabular-nums">
                            {p.would_email.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <AlreadyRestartedList years={plan.alreadyRestarted} />
                {plan.skipped.length > 0 ? (
                  <p className="text-xs text-gray-500">
                    Left alone (nobody to email): {plan.skipped.join(", ")}.
                  </p>
                ) : null}
                <p className="text-xs text-gray-500">
                  Each year&apos;s current numbers are saved to Campaign history
                  first, then its Progress counts start over.
                </p>
              </>
            )}
            <div>
              <Label
                htmlFor="bulk-cycle-date"
                className="text-xs text-gray-500"
              >
                First email goes out on
              </Label>
              <Input
                id="bulk-cycle-date"
                type="date"
                min={todayIso()}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 w-[10.5rem]"
              />
            </div>
            {running && plan ? (
              <p>
                Starting… {done} of {plan.years.length}
              </p>
            ) : null}
          </DialogBody>
          <DialogFooter>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setOpen(false)}
              disabled={running}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={run}
              disabled={
                running || !date || plan === null || plan.years.length === 0
              }
            >
              {running
                ? "Starting…"
                : plan
                  ? `Start ${yearsLabel(plan.years.length)}`
                  : "Start"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

/**
 * Years the bulk button leaves alone because their current cycle was started in
 * the last 14 days (api#736). Shown so a second press explains itself instead
 * of silently doing less.
 */
export function AlreadyRestartedList({
  years,
}: {
  years: { graduation_year: number; restarted_on: string | null }[];
}) {
  if (years.length === 0) return null;
  return (
    <div className="text-xs text-gray-500">
      <p>Left alone (already restarted, reminders still going out):</p>
      <ul className="mt-1 list-none space-y-0.5 pl-0">
        {years.map((y) => (
          <li key={y.graduation_year}>
            {y.graduation_year}: already restarted{" "}
            {formatRestartDate(y.restarted_on)}
          </li>
        ))}
      </ul>
    </div>
  );
}
