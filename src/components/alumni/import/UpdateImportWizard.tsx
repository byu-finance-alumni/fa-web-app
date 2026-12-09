"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import type {
  UpdateImportPreview,
  UpdateImportRowReport,
  UpdateImportResult,
  UpdateImportRowResult,
} from "@/types/alumni";
import type { ManualEditAlert as ManualEditAlertData } from "@/lib/updateImport";
import {
  previewUpdateImport,
  commitUpdateImport,
  downloadCohortUpdateCsv,
  getGraduationYears,
  getGraduationClasses,
} from "@/app/(app)/alumni/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
  applyAnywayField,
  CSV_ACCEPT_ATTR,
  fieldLabel,
  formatCell as fmt,
  ignoredColumns,
  isCsvFile as isCsv,
  manualEditAlert,
  manualEditDate,
  manualEditHeadline,
  manualEditor,
  nameMismatchText,
  partitionPreviewRows,
  previewGate,
} from "@/lib/updateImport";

type Step = "upload" | "review" | "result";

/** Build a FormData carrying the single file under the `file` key, plus the
 *  "Apply anyway" row numbers (#734) when there are any. */
function fileForm(file: File, applyAnyway?: ReadonlySet<number>): FormData {
  const fd = new FormData();
  fd.append("file", file, file.name);
  if (applyAnyway && applyAnyway.size > 0) {
    fd.append("apply_anyway_rows", applyAnywayField(applyAnyway));
  }
  return fd;
}

/** Trigger a browser download of `text` as `filename` (client-side Blob). */
function downloadCsv(filename: string, text: string) {
  const blob = new Blob([text], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * "Update existing alumni (CSV)" wizard. Mirrors {@link ImportWizard}'s
 * upload → preview → confirm → result flow, but calls the mass-UPDATE
 * endpoints: matched by BYU/Net ID, blank cells left unchanged, unmatched rows
 * reported (never created). Text-only controls, no icons.
 *
 * #610 put the arbitrary CSV first. The cohort round-trip (export → edit →
 * re-upload) is still here and still the easiest path, but it is now the
 * fallback offered UNDER the drop zone rather than a mandatory first step: the
 * backend accepts any CSV carrying a Net ID column plus whichever columns the
 * operator happens to have, ignores the ones it doesn't recognize (listed in
 * the review step), and leaves absent columns untouched.
 *
 * The confirm step is not optional and never has been — `previewGate` is the
 * single place that decides whether Apply is reachable, and this component owns
 * no other path to `commitUpdateImport`.
 */
export function UpdateImportWizard() {
  const [step, setStep] = useState<Step>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const [preview, setPreview] = useState<UpdateImportPreview | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [checking, startChecking] = useTransition();

  const [result, setResult] = useState<UpdateImportResult | null>(null);
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [updating, startUpdating] = useTransition();
  // Name-mismatch rows the operator ticked "Apply anyway" on (#734).
  const [applyAnyway, setApplyAnyway] = useState<Set<number>>(new Set());
  const toggleApplyAnyway = (rowNum: number) =>
    setApplyAnyway((prev) => {
      const next = new Set(prev);
      if (next.has(rowNum)) next.delete(rowNum);
      else next.add(rowNum);
      return next;
    });

  // Step 1 — export a cohort by graduation year OR class year. The lists mirror
  // the alumni-list filters (FilterOptions.graduation_years / graduation_classes);
  // if one can't load we fall back to a plain year input so export still works.
  const [gradYears, setGradYears] = useState<number[]>([]);
  const [classYears, setClassYears] = useState<number[]>([]);
  const [mode, setMode] = useState<"grad" | "class">("grad");
  const [selectedYear, setSelectedYear] = useState<string>("");
  const [exportError, setExportError] = useState<string | null>(null);
  const [exporting, startExporting] = useTransition();

  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    void getGraduationYears().then((res) => {
      if (active && res.ok) setGradYears(res.years);
    });
    void getGraduationClasses().then((res) => {
      if (active && res.ok) setClassYears(res.years);
    });
    return () => {
      active = false;
    };
  }, []);

  const onExport = () => {
    const year = Number(selectedYear);
    if (!selectedYear || !Number.isFinite(year)) {
      setExportError(
        mode === "grad"
          ? "Pick a graduation year to export."
          : "Pick a class year to export.",
      );
      return;
    }
    setExportError(null);
    startExporting(async () => {
      const res = await downloadCohortUpdateCsv(
        mode === "grad" ? { gradYear: year } : { classYear: year },
      );
      if (res.ok) {
        const tag = mode === "grad" ? "gradyear" : "classof";
        downloadCsv(`alumni-${tag}-${year}-update.csv`, res.csv);
      } else {
        setExportError(res.error);
      }
    });
  };

  const pickFile = (next: File | null) => {
    setPreview(null);
    setPreviewError(null);
    setResult(null);
    setUpdateError(null);
    setApplyAnyway(new Set());
    if (!next) {
      setFile(null);
      setFileError(null);
      return;
    }
    if (!isCsv(next)) {
      setFile(null);
      setFileError("That isn't a .csv file. Choose a CSV export.");
      return;
    }
    setFileError(null);
    setFile(next);
  };

  const onCheck = () => {
    if (!file) return;
    setPreviewError(null);
    startChecking(async () => {
      const res = await previewUpdateImport(fileForm(file));
      if (res.ok) {
        setPreview(res.data);
        setStep("review");
      } else {
        setPreviewError(res.error);
      }
    });
  };

  const onApply = () => {
    if (!file) return;
    setUpdateError(null);
    startUpdating(async () => {
      const res = await commitUpdateImport(fileForm(file, applyAnyway));
      if (res.ok) {
        setResult(res.data);
        setStep("result");
      } else {
        setUpdateError(res.error);
      }
    });
  };

  return (
    <div className="mx-auto max-w-5xl">
      <StepHeader step={step} />

      {step === "upload" && (
        <div className="space-y-4">
          <UploadStep
            file={file}
            fileError={fileError}
            dragOver={dragOver}
            previewError={previewError}
            inputRef={inputRef}
            setDragOver={setDragOver}
            onPick={pickFile}
            onCheck={onCheck}
          />
          <ExportStep
            mode={mode}
            onSelectMode={(m) => {
              setMode(m);
              setSelectedYear("");
              setExportError(null);
            }}
            years={mode === "grad" ? gradYears : classYears}
            selectedYear={selectedYear}
            exporting={exporting}
            exportError={exportError}
            onSelectYear={(v) => {
              setSelectedYear(v);
              setExportError(null);
            }}
            onExport={onExport}
          />
          {/* The only route out of step 1 is the dry run — there is no path from
              here to `commitUpdateImport`. */}
          <div className="flex items-center justify-end gap-3">
            <Button asChild variant="secondary">
              <Link href="/alumni">Cancel</Link>
            </Button>
            <Button
              variant="primary"
              onClick={onCheck}
              disabled={!file || checking}
            >
              {checking ? "Checking…" : "Preview changes"}
            </Button>
          </div>
        </div>
      )}

      {step === "review" && preview && (
        <ReviewStep
          preview={preview}
          applyAnyway={applyAnyway}
          onToggleApplyAnyway={toggleApplyAnyway}
          updating={updating}
          updateError={updateError}
          onBack={() => {
            pickFile(null);
            setStep("upload");
          }}
          onApply={onApply}
        />
      )}

      {step === "result" && result && (
        <ResultStep
          result={result}
          onUpdateAnother={() => {
            pickFile(null);
            setStep("upload");
          }}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------- step header --- */

function StepHeader({ step }: { step: Step }) {
  const steps: { id: Step; label: string }[] = [
    { id: "upload", label: "Choose a CSV" },
    { id: "review", label: "Review changes" },
    { id: "result", label: "Done" },
  ];
  const activeIndex = steps.findIndex((s) => s.id === step);
  return (
    <ol
      className="mb-6 flex items-center text-sm"
      aria-label={`Update step ${activeIndex + 1} of ${steps.length}: ${
        steps[activeIndex]?.label ?? ""
      }`}
    >
      {steps.map((s, i) => {
        const done = i < activeIndex;
        const active = i === activeIndex;
        return (
          <li
            key={s.id}
            className={
              i < steps.length - 1
                ? "flex flex-1 items-center"
                : "flex items-center"
            }
          >
            <span
              className="flex items-center gap-2"
              aria-current={active ? "step" : undefined}
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                  active
                    ? "bg-brand-blue-600 text-white ring-2 ring-brand-blue-100"
                    : done
                      ? "bg-success-600 text-white"
                      : "border border-gray-300 bg-white text-gray-400"
                }`}
              >
                {i + 1}
              </span>
              <span
                className={`font-medium ${
                  active
                    ? "text-gray-900"
                    : done
                      ? "text-gray-700"
                      : "text-gray-400"
                }`}
              >
                {s.label}
              </span>
            </span>
            {i < steps.length - 1 && (
              <span
                className={`mx-3 h-0.5 flex-1 rounded-full ${
                  done ? "bg-success-600" : "bg-gray-200"
                }`}
                aria-hidden="true"
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

/* -------------------------------------------------- step 1a: export cohort --- */

function ExportStep({
  mode,
  onSelectMode,
  years,
  selectedYear,
  exporting,
  exportError,
  onSelectYear,
  onExport,
}: {
  mode: "grad" | "class";
  onSelectMode: (m: "grad" | "class") => void;
  years: number[];
  selectedYear: string;
  exporting: boolean;
  exportError: string | null;
  onSelectYear: (v: string) => void;
  onExport: () => void;
}) {
  const hasYears = years.length > 0;
  const label = mode === "grad" ? "Graduation year" : "Class year";
  return (
    <Card className="p-6">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-gray-900">
          Don&apos;t have a file? Export a cohort to start from
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Pick a cohort by graduation year or class year and export it. The
          export already carries every column and each alumnus&apos;s current
          values, so you only edit the cells you want changed, then upload it
          above.
        </p>
      </div>

      {/* Cohort selector: graduation year vs class year (BYU vs Marriott). The
          two years can differ for the same alumnus, so staff choose which one
          defines the cohort. Text-only toggle, no icons. */}
      <div
        className="mb-4 inline-flex rounded-lg border border-gray-200 p-0.5"
        role="group"
        aria-label="Select cohort by"
      >
        <button
          type="button"
          onClick={() => onSelectMode("grad")}
          aria-pressed={mode === "grad"}
          className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
            mode === "grad"
              ? "bg-brand-blue-600 text-white"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          By graduation year
        </button>
        <button
          type="button"
          onClick={() => onSelectMode("class")}
          aria-pressed={mode === "class"}
          className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
            mode === "class"
              ? "bg-brand-blue-600 text-white"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          By class year
        </button>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="w-48">
          <Label htmlFor="cohort-year" className="mb-1.5">
            {label}
          </Label>
          {hasYears ? (
            <Select
              id="cohort-year"
              value={selectedYear}
              onChange={(e) => onSelectYear(e.target.value)}
            >
              <option value="">Select a year…</option>
              {years.map((y) => (
                <option key={y} value={String(y)}>
                  {y}
                </option>
              ))}
            </Select>
          ) : (
            <Input
              id="cohort-year"
              type="number"
              inputMode="numeric"
              placeholder="e.g. 2024"
              value={selectedYear}
              onChange={(e) => onSelectYear(e.target.value)}
            />
          )}
        </div>
        <Button
          variant="secondary"
          onClick={onExport}
          disabled={!selectedYear || exporting}
        >
          {exporting ? "Exporting…" : "Export CSV"}
        </Button>
      </div>

      {exportError && (
        <p className="mt-3 text-sm text-danger-600">{exportError}</p>
      )}
    </Card>
  );
}

/* ------------------------------------------------------ step 1a: import csv --- */

function UploadStep({
  file,
  fileError,
  dragOver,
  previewError,
  inputRef,
  setDragOver,
  onPick,
  onCheck,
}: {
  file: File | null;
  fileError: string | null;
  dragOver: boolean;
  previewError: string | null;
  inputRef: React.RefObject<HTMLInputElement | null>;
  setDragOver: (v: boolean) => void;
  onPick: (f: File | null) => void;
  onCheck: () => void;
}) {
  return (
    <>
      <Card className="p-6">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Import CSV</h2>
          <p className="mt-1 text-sm text-gray-500">
            Drop in any CSV that has a <strong>Net ID</strong> column (or BYU
            ID). Column headings are matched against the fields we store.
            Headings we don&apos;t recognize are ignored and listed for you,
            and columns your file leaves out are left alone.
          </p>
          <p className="mt-2 text-sm text-gray-500">
            Nothing is written yet. The next screen shows every row that would
            change, old value to new value, plus any Net ID that matched no
            profile. You confirm from there.
          </p>
        </div>

        {/* Drag-and-drop zone */}
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const dropped = e.dataTransfer.files?.[0];
            if (dropped) onPick(dropped);
          }}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-12 text-center transition ${
            dragOver
              ? "border-brand-blue-600 bg-brand-blue-50"
              : "border-gray-300 bg-gray-50 hover:border-brand-blue-300 hover:bg-brand-blue-50/40"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept={CSV_ACCEPT_ATTR}
            className="sr-only"
            onChange={(e) => onPick(e.target.files?.[0] ?? null)}
          />
          <p className="text-sm font-medium text-gray-900">
            Drag a CSV here, or click to choose a file
          </p>
          <p className="mt-1 text-xs text-gray-500">.csv files only</p>
        </label>

        {fileError && (
          <p className="mt-3 text-sm text-danger-600">{fileError}</p>
        )}

        {file && (
          <div className="mt-4 flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <span className="truncate text-sm font-medium text-gray-900">
                {file.name}
              </span>
              <span className="shrink-0 text-xs text-gray-500">
                {(file.size / 1024).toFixed(1)} KB
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onPick(null)}
              aria-label="Remove file"
            >
              Remove
            </Button>
          </div>
        )}

        {previewError && (
          <div className="mt-4 flex items-start justify-between gap-3 rounded-lg border border-danger-600/30 bg-danger-50 px-3 py-2.5">
            <p className="text-sm text-danger-600">{previewError}</p>
            <Button
              variant="link"
              size="sm"
              onClick={onCheck}
              className="shrink-0 px-0 text-danger-600 hover:text-danger-600"
            >
              Retry
            </Button>
          </div>
        )}
      </Card>
    </>
  );
}

/* ----------------------------------------------------------- step 2: review --- */

function ReviewStep({
  preview,
  applyAnyway,
  onToggleApplyAnyway,
  updating,
  updateError,
  onBack,
  onApply,
}: {
  preview: UpdateImportPreview;
  applyAnyway: ReadonlySet<number>;
  onToggleApplyAnyway: (row: number) => void;
  updating: boolean;
  updateError: string | null;
  onBack: () => void;
  onApply: () => void;
}) {
  const { summary, header_errors, rows } = preview;

  const { changed, unmatched, errored } = partitionPreviewRows(rows);
  const {
    headersOk: columns_ok,
    nothingToDo,
    willApply,
    canApply,
  } = previewGate(preview, applyAnyway);
  const held = summary.with_changes - willApply;
  const ignored = ignoredColumns(preview);
  const manualEdits = manualEditAlert(preview);

  return (
    <div className="space-y-4">
      {/* Rows that would revert a recent hand correction (#420) — first thing
          on the screen, above the counts, because it is the one finding here
          that a clean-looking preview otherwise hides. It never gates Apply. */}
      {manualEdits.show && <ManualEditWarning alert={manualEdits} />}

      {/* Summary counts */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <SummaryCard label="Rows in file" value={summary.total} />
        <SummaryCard label="Matched" value={summary.matched} />
        <SummaryCard
          label="Will update"
          value={willApply}
          tone={willApply > 0 ? "success" : undefined}
        />
        <SummaryCard
          label="Unmatched"
          value={summary.unmatched}
          tone={summary.unmatched > 0 ? "warning" : undefined}
        />
        <SummaryCard
          label="Errors"
          value={summary.errors}
          tone={summary.errors > 0 ? "danger" : undefined}
        />
      </div>

      <p className="text-sm text-gray-700">
        <span className="font-semibold text-gray-900">
          {willApply}
        </span>{" "}
        {/* Held-back name mismatches (#734) are not counted until ticked. */}
        profile{willApply === 1 ? "" : "s"} will be updated
        {" · "}
        {summary.unmatched} unmatched
        {" · "}
        {summary.errors} error{summary.errors === 1 ? "" : "s"}
        {held > 0 && (
          <>
            {" · "}
            <span className="font-medium text-danger-600">
              {held} held back (name doesn&apos;t match)
            </span>
          </>
        )}
      </p>

      {!columns_ok && (
        <div className="rounded-lg border border-danger-600/40 bg-danger-50 p-4">
          <p className="text-sm font-semibold text-danger-600">
            This file can&apos;t be used to update anyone
          </p>
          <ul className="mt-2 list-inside list-disc space-y-1 pl-1 text-sm text-danger-600">
            {header_errors.map((h, i) => (
              <li key={i}>{h}</li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-gray-700">
            Fix the heading row and upload it again. No profiles can be updated
            until then. Exporting a cohort below gives you a file with the right
            headings already in place.
          </p>
        </div>
      )}

      {/* Unrecognized headings are skipped rather than fatal (#610), which
          means a MISTYPED heading would otherwise vanish without a word. Name
          every one of them here, before the operator confirms. */}
      {columns_ok && ignored.length > 0 && (
        <div className="rounded-lg border border-warning-600/30 bg-warning-50 p-4">
          <p className="text-sm font-semibold text-warning-600">
            {ignored.length} column{ignored.length === 1 ? "" : "s"} ignored
          </p>
          <p className="mt-1 text-sm text-gray-700">
            These headings don&apos;t match a field we store, so they were
            skipped, but the rest of each row still applies. If one of them is a
            typo, fix the heading and upload again.
          </p>
          <ul className="mt-3 max-h-40 list-inside list-disc space-y-1 overflow-auto pl-1 text-sm text-gray-700">
            {ignored.map((c, i) => (
              <li key={`${c}-${i}`}>{c}</li>
            ))}
          </ul>
        </div>
      )}

      {nothingToDo && (
        <div className="rounded-lg border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          Nothing will change. Every matched row already holds the values in
          this file.
        </div>
      )}

      {columns_ok && changed.length > 0 && (
        <ChangeTable
          rows={changed}
          applyAnyway={applyAnyway}
          onToggleApplyAnyway={onToggleApplyAnyway}
        />
      )}

      {columns_ok && unmatched.length > 0 && (
        <UnmatchedList rows={unmatched} />
      )}

      {columns_ok && errored.length > 0 && (
        <ErrorList rows={errored} />
      )}

      {updateError && (
        <div className="flex items-start justify-between gap-3 rounded-lg border border-danger-600/30 bg-danger-50 px-3 py-2.5">
          <p className="text-sm text-danger-600">{updateError}</p>
          <Button
            variant="link"
            size="sm"
            onClick={onApply}
            className="shrink-0 px-0 text-danger-600 hover:text-danger-600"
          >
            Retry
          </Button>
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <Button variant="secondary" onClick={onBack}>
          Choose a different file
        </Button>
        <Button
          variant="primary"
          onClick={onApply}
          disabled={!canApply || updating}
        >
          {updating
            ? "Applying…"
            : `Apply ${willApply} update${willApply === 1 ? "" : "s"}`}
        </Button>
      </div>
    </div>
  );
}

/**
 * The rows that would revert a RECENT hand correction (#420).
 *
 * A staffer fixes an employer in the profile editor, a colleague uploads a
 * week-old cohort export, and the fix is gone — in the change table it looks
 * like any other field change. So this names the rows: who to check, what would
 * change, and who touched the record last.
 *
 * Warn, not block (Jake's call): no confirmation step, no per-row opt-out, and
 * nothing here feeds `previewGate` — Apply stays exactly as reachable as it was.
 * Its weight comes from position (first on the screen) and a full-strength
 * warning border rather than from standing in the operator's way. It renders
 * only when at least one row is flagged; a banner on every import is one people
 * learn to dismiss.
 */
function ManualEditWarning({ alert }: { alert: ManualEditAlertData }) {
  return (
    <div
      role="alert"
      className="rounded-lg border-2 border-warning-600 bg-warning-50 p-4 shadow-card"
    >
      <h2 className="text-base font-semibold text-warning-600">
        Double-check these before you apply
      </h2>
      <p className="mt-1 text-sm font-medium text-gray-900">
        {manualEditHeadline(alert)}
      </p>
      <p className="mt-1 text-sm text-gray-700">
        Someone corrected these profiles by hand recently, and this file holds a
        different value. If the file is older than the correction, applying it
        puts the old value back. Nothing is blocked: Apply still updates every
        row below, so open the ones that look wrong first.
      </p>

      {/* Guard rather than an empty list: the count comes from the summary and
          the list from the rows, so a payload where they disagree still gets a
          headline that says how many, without a heading over nothing. */}
      {alert.rows.length > 0 && (
        <ul className="mt-3 max-h-72 space-y-2 overflow-auto">
          {alert.rows.map((row) => {
            const warning = row.overwrites_manual_edit;
            if (!warning) return null;
            const when = manualEditDate(warning.manually_edited_at);
            const who = manualEditor(warning);
            return (
              <li
                key={row.row}
                className="rounded-md border border-warning-600/30 bg-white p-3"
              >
                <div className="flex flex-wrap items-baseline gap-2 text-sm">
                  <span className="shrink-0 tabular-nums text-gray-500">
                    Row {row.row}
                  </span>
                  <span className="font-medium text-gray-900">
                    {row.name || "—"}
                  </span>
                  {row.alumni_id != null && (
                    <Link
                      href={`/alumni/${row.alumni_id}`}
                      className="text-xs font-medium text-brand-blue-600 underline hover:text-brand-blue-500"
                    >
                      View #{row.alumni_id}
                    </Link>
                  )}
                </div>

                <ul className="mt-1.5 space-y-1 text-sm text-gray-700">
                  {row.changes.map((c, i) => (
                    <li key={`${c.field}-${i}`}>
                      <span className="font-medium text-gray-900">
                        {fieldLabel(c.field)}:
                      </span>{" "}
                      <span className="text-gray-500 line-through">
                        {fmt(c.old)}
                      </span>{" "}
                      <span aria-hidden="true">→</span>{" "}
                      <span className="text-gray-900">{fmt(c.new)}</span>
                    </li>
                  ))}
                </ul>

                {/* Who last touched it. `unknown` means an older row or an edit
                    that came from an import — say we don't know rather than
                    putting a name to it. */}
                <p className="mt-2 text-xs text-gray-700">
                  Edited by hand{when ? ` on ${when}` : ""}
                  {who.name ? (
                    <>
                      {" by "}
                      <span className="font-medium text-gray-900">
                        {who.name}
                      </span>
                      {who.note && (
                        <span className="text-gray-500"> ({who.note})</span>
                      )}
                    </>
                  ) : (
                    <span className="text-gray-500"> (editor not recorded)</span>
                  )}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/**
 * The matched-and-changed rows: name + each field change as `Field: old → new`.
 *
 * A row whose name doesn't match the matched record (#734) carries the plain
 * text flag and an "Apply anyway" checkbox. Unticked, the server skips it.
 */
export function ChangeTable({
  rows,
  applyAnyway,
  onToggleApplyAnyway,
}: {
  rows: UpdateImportRowReport[];
  applyAnyway: ReadonlySet<number>;
  onToggleApplyAnyway: (row: number) => void;
}) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-gray-500">
        Changes ({rows.length})
      </p>
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-card">
        <div className="max-h-[28rem] overflow-auto">
          <table className="w-full border-collapse text-sm">
            <thead className="sticky top-0 z-10 bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
              <tr>
                <th className="w-16 px-3 py-2 text-right">Row</th>
                <th className="w-56 px-3 py-2">Name</th>
                <th className="px-3 py-2">Changes</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.row}
                  className="border-t border-gray-200 align-top hover:bg-gray-50"
                >
                  <td className="px-3 py-2 text-right align-top tabular-nums text-gray-500">
                    {row.row}
                  </td>
                  <td className="px-3 py-2 align-top">
                    <span className="font-medium text-gray-900">
                      {row.name || "—"}
                    </span>
                    {row.alumni_id != null && (
                      <Link
                        href={`/alumni/${row.alumni_id}`}
                        className="ml-2 text-xs font-medium text-brand-blue-600 underline hover:text-brand-blue-500"
                      >
                        View #{row.alumni_id}
                      </Link>
                    )}
                    {row.name_mismatch && (
                      <div className="mt-1.5 rounded-md border border-danger-600/30 bg-danger-50 p-2">
                        <p className="text-xs font-medium text-danger-600">
                          {nameMismatchText(row.name_mismatch)}
                        </p>
                        <label className="mt-1.5 flex items-center gap-2 text-xs text-gray-700">
                          <input
                            type="checkbox"
                            className="h-4 w-4 rounded border-gray-300 accent-brand-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue-500 focus-visible:ring-offset-1"
                            checked={applyAnyway.has(row.row)}
                            onChange={() => onToggleApplyAnyway(row.row)}
                          />
                          Apply anyway
                        </label>
                        {!applyAnyway.has(row.row) && (
                          <p className="mt-1 text-xs text-gray-500">
                            Skipped unless ticked.
                          </p>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-2 align-top text-gray-700">
                    <ul className="space-y-1">
                      {row.changes.map((c, i) => (
                        <li key={`${c.field}-${i}`}>
                          <span className="font-medium text-gray-900">
                            {fieldLabel(c.field)}:
                          </span>{" "}
                          <span className="text-gray-500 line-through">
                            {fmt(c.old)}
                          </span>{" "}
                          <span aria-hidden="true">→</span>{" "}
                          <span className="text-gray-900">{fmt(c.new)}</span>
                        </li>
                      ))}
                    </ul>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/** Rows with no active match — reported, never created. */
function UnmatchedList({ rows }: { rows: UpdateImportRowReport[] }) {
  return (
    <div className="rounded-lg border border-warning-600/30 bg-warning-50 p-4">
      <p className="text-sm font-semibold text-warning-600">
        {rows.length} unmatched row{rows.length === 1 ? "" : "s"} (not updated)
      </p>
      <p className="mt-1 text-sm text-gray-700">
        No active profile matched these rows by BYU or Net ID, so they are skipped,
        never created.
      </p>
      <ul className="mt-3 max-h-48 space-y-1 overflow-auto text-sm">
        {rows.map((r) => (
          <li key={r.row} className="flex items-baseline gap-2 text-gray-700">
            <span className="shrink-0 tabular-nums text-gray-500">
              Row {r.row}
            </span>
            <span className="font-medium text-gray-900">{r.name || "—"}</span>
            {r.message && (
              <span className="text-warning-600">— {r.message}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Rows that failed to map/validate. */
function ErrorList({ rows }: { rows: UpdateImportRowReport[] }) {
  return (
    <div className="rounded-lg border border-danger-600/30 bg-danger-50 p-4">
      <p className="text-sm font-semibold text-danger-600">
        {rows.length} row{rows.length === 1 ? "" : "s"} with errors (not updated)
      </p>
      <ul className="mt-3 max-h-48 space-y-1 overflow-auto text-sm">
        {rows.map((r) => (
          <li key={r.row} className="flex items-baseline gap-2 text-gray-700">
            <span className="shrink-0 tabular-nums text-gray-500">
              Row {r.row}
            </span>
            <span className="font-medium text-gray-900">{r.name || "—"}</span>
            <span className="text-danger-600">
              — {r.error || "Couldn't process this row."}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone?: "success" | "danger" | "warning";
}) {
  const valueClass =
    tone === "success"
      ? "text-success-600"
      : tone === "danger"
        ? "text-danger-600"
        : tone === "warning"
          ? "text-warning-600"
          : "text-gray-900";
  return (
    <Card className="p-4">
      <span className="block text-xs font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </span>
      <p
        className={`mt-1.5 text-2xl font-semibold tabular-nums tracking-tight ${valueClass}`}
      >
        {value}
      </p>
    </Card>
  );
}

/* ----------------------------------------------------------- step 3: result --- */

function ResultStep({
  result,
  onUpdateAnother,
}: {
  result: UpdateImportResult;
  onUpdateAnother: () => void;
}) {
  const updated = result.results.filter((r) => r.status === "updated");
  const unmatched = result.results.filter(
    (r) => r.status === "unmatched" || r.status === "unmatched_archived",
  );
  const errored = result.results.filter((r) => r.status === "error");
  const skippedName = result.results.filter(
    (r) => r.status === "skipped_name_mismatch",
  );

  return (
    <div className="space-y-4">
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900">Update complete</h2>
        <p className="text-sm text-gray-500">
          {result.updated} profile{result.updated === 1 ? "" : "s"} updated
          {result.unchanged > 0 ? `, ${result.unchanged} unchanged` : ""}
          {result.unmatched > 0 ? `, ${result.unmatched} unmatched` : ""}
          {result.skipped_name_mismatch > 0
            ? `, ${result.skipped_name_mismatch} skipped (name doesn't match)`
            : ""}
          {result.errors > 0 ? `, ${result.errors} error${
            result.errors === 1 ? "" : "s"
          }` : ""}
          .
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <SummaryCard label="Updated" value={result.updated} tone="success" />
          <SummaryCard label="Unchanged" value={result.unchanged} />
          <SummaryCard
            label="Unmatched"
            value={result.unmatched}
            tone={result.unmatched > 0 ? "warning" : undefined}
          />
          <SummaryCard
            label="Errors"
            value={result.errors}
            tone={result.errors > 0 ? "danger" : undefined}
          />
        </div>

        {updated.length > 0 && (
          <div className="mt-5">
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-gray-500">
              Updated ({updated.length})
            </p>
            <ul className="max-h-48 space-y-1 overflow-auto text-sm">
              {updated.map((r) => (
                <ResultRow key={r.row} row={r} tone="success" />
              ))}
            </ul>
          </div>
        )}

        {unmatched.length > 0 && (
          <div className="mt-5 rounded-lg border border-warning-600/30 bg-warning-50 p-4">
            <p className="text-sm font-semibold text-warning-600">
              {unmatched.length} unmatched row
              {unmatched.length === 1 ? "" : "s"} (not updated)
            </p>
            <ul className="mt-3 max-h-48 space-y-1 overflow-auto text-sm">
              {unmatched.map((r) => (
                <ResultRow key={r.row} row={r} tone="warning" />
              ))}
            </ul>
          </div>
        )}

        {skippedName.length > 0 && (
          <div className="mt-5 rounded-lg border border-danger-600/30 bg-danger-50 p-4">
            <p className="text-sm font-semibold text-danger-600">
              {skippedName.length} row{skippedName.length === 1 ? "" : "s"}{" "}
              skipped because the name doesn&apos;t match (not updated)
            </p>
            <ul className="mt-3 max-h-48 space-y-1 overflow-auto text-sm">
              {skippedName.map((r) => (
                <ResultRow key={r.row} row={r} tone="danger" />
              ))}
            </ul>
          </div>
        )}

        {errored.length > 0 && (
          <div className="mt-5 rounded-lg border border-danger-600/30 bg-danger-50 p-4">
            <p className="text-sm font-semibold text-danger-600">
              {errored.length} row{errored.length === 1 ? "" : "s"} with errors
              (not updated)
            </p>
            <ul className="mt-3 max-h-48 space-y-1 overflow-auto text-sm">
              {errored.map((r) => (
                <ResultRow key={r.row} row={r} tone="danger" />
              ))}
            </ul>
          </div>
        )}
      </Card>

      <div className="flex items-center justify-end gap-3">
        <Button variant="secondary" onClick={onUpdateAnother}>
          Update another file
        </Button>
        <Button asChild variant="primary">
          <Link href="/alumni">Go to alumni list</Link>
        </Button>
      </div>
    </div>
  );
}

function ResultRow({
  row,
  tone,
}: {
  row: UpdateImportRowResult;
  tone: "success" | "warning" | "danger";
}) {
  const msgClass =
    tone === "danger"
      ? "text-danger-600"
      : tone === "warning"
        ? "text-warning-600"
        : "text-gray-500";
  return (
    <li className="flex items-baseline gap-2 text-gray-700">
      <span className="shrink-0 tabular-nums text-gray-500">Row {row.row}</span>
      <span className="font-medium text-gray-900">{row.name || "—"}</span>
      {row.alumni_id != null && tone === "success" && (
        <Badge variant="tag">#{row.alumni_id}</Badge>
      )}
      {row.message && <span className={msgClass}>— {row.message}</span>}
    </li>
  );
}
