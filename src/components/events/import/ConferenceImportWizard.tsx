"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import {
  commitConferenceAlumni,
  commitConferenceFriends,
  downloadConferenceTemplate,
  previewConferenceAlumni,
  previewConferenceFriends,
  type ConferenceKind,
} from "@/app/(app)/admin/import/conference-actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { downloadCsvFile } from "@/lib/csv";
import {
  alumniStatusLabel,
  alumniWillAdd,
  applyAnywayValue,
  friendStatusLabel,
  friendWillImport,
  statusTone,
} from "@/lib/conferenceImport";
import type {
  ConferenceAlumniPreview,
  ConferenceAlumniResult,
  ConferenceAlumniRow,
  ConferenceEventResult,
  ConferenceFriendPreview,
  ConferenceFriendResult,
  ConferenceFriendRow,
  ConferenceGroup,
} from "@/types/conference-import";

type Step = "upload" | "review" | "result";

const isCsv = (file: File) =>
  file.name.toLowerCase().endsWith(".csv") ||
  file.type === "text/csv" ||
  file.type === "application/vnd.ms-excel";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

const TONE_CLASS = {
  success: "text-success-600",
  warning: "text-warning-600",
  danger: "text-danger-600",
  muted: "text-gray-500",
} as const;

const COPY: Record<ConferenceKind, { title: string; body: string; template: string }> = {
  alumni: {
    title: "Upload a conference attendee CSV",
    body:
      "Columns: Net ID, First name, Last name, Conference. Put the year inside the conference name, for example \"2026 Real Estate Conference\". Rows with the same conference become one event (an existing event with that exact name is reused) and each alum is added as an attendee. One person can be on several rows. A Net ID whose name doesn't match is skipped unless you tick \"Apply anyway\"; a Net ID that isn't in the system is skipped.",
    template: "conference-import-template.csv",
  },
  friends: {
    title: "Upload a conference friends CSV",
    body:
      "For people without a Net ID. Every friend column is in the template, plus Conference. Each row needs a first name, a last name and at least one way to reach them (email, phone or LinkedIn). A row matches an existing friend when the full name and an email or phone match; otherwise a new friend is created. Each friend is added as an attendee of their conference.",
    template: "conference-friends-template.csv",
  },
};

/**
 * Conference imports under Manage → Import CSV (fa-web-api #741 Conference,
 * #742 Conference Friends). Upload → check (dry run) → import. Text-only
 * controls (no icons). The backend re-parses the file on import and enforces
 * every rule, including the name-mismatch skip.
 */
export function ConferenceImportWizard({ kind }: { kind: ConferenceKind }) {
  const [step, setStep] = useState<Step>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const [alumniPreview, setAlumniPreview] = useState<ConferenceAlumniPreview | null>(null);
  const [friendPreview, setFriendPreview] = useState<ConferenceFriendPreview | null>(null);
  const [applyAnyway, setApplyAnyway] = useState<Set<number>>(new Set());
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [checking, startChecking] = useTransition();

  const [alumniResult, setAlumniResult] = useState<ConferenceAlumniResult | null>(null);
  const [friendResult, setFriendResult] = useState<ConferenceFriendResult | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importing, startImporting] = useTransition();

  const [templateError, setTemplateError] = useState<string | null>(null);
  const [downloadingTemplate, startTemplate] = useTransition();

  const copy = COPY[kind];

  const reset = (next: File | null) => {
    setAlumniPreview(null);
    setFriendPreview(null);
    setApplyAnyway(new Set());
    setPreviewError(null);
    setAlumniResult(null);
    setFriendResult(null);
    setImportError(null);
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

  const form = (withApplyAnyway = false) => {
    const fd = new FormData();
    if (file) fd.append("file", file, file.name);
    if (withApplyAnyway && alumniPreview) {
      const value = applyAnywayValue(alumniPreview.rows, applyAnyway);
      if (value) fd.append("apply_anyway_rows", value);
    }
    return fd;
  };

  const onCheck = () => {
    if (!file) return;
    setPreviewError(null);
    startChecking(async () => {
      if (kind === "alumni") {
        const res = await previewConferenceAlumni(form());
        if (res.ok) {
          setAlumniPreview(res.data);
          setApplyAnyway(new Set());
          setStep("review");
        } else setPreviewError(res.error);
      } else {
        const res = await previewConferenceFriends(form());
        if (res.ok) {
          setFriendPreview(res.data);
          setStep("review");
        } else setPreviewError(res.error);
      }
    });
  };

  const onImport = () => {
    if (!file) return;
    setImportError(null);
    startImporting(async () => {
      if (kind === "alumni") {
        const res = await commitConferenceAlumni(form(true));
        if (res.ok && res.data.imported) {
          setAlumniResult(res.data);
          setStep("result");
        } else {
          setImportError(res.ok ? (res.data.error ?? "Import failed.") : res.error);
        }
      } else {
        const res = await commitConferenceFriends(form());
        if (res.ok) {
          setFriendResult(res.data);
          setStep("result");
        } else setImportError(res.error);
      }
    });
  };

  const onTemplate = () => {
    setTemplateError(null);
    startTemplate(async () => {
      const res = await downloadConferenceTemplate(kind);
      if (res.ok) downloadCsvFile(copy.template, res.csv);
      else setTemplateError(res.error);
    });
  };

  const toggleApplyAnyway = (row: number) =>
    setApplyAnyway((prev) => {
      const next = new Set(prev);
      if (next.has(row)) next.delete(row);
      else next.add(row);
      return next;
    });

  const preview = kind === "alumni" ? alumniPreview : friendPreview;
  const willWrite =
    kind === "alumni"
      ? alumniPreview
        ? alumniWillAdd(alumniPreview.rows, applyAnyway)
        : 0
      : friendPreview
        ? friendPreview.rows.filter(friendWillImport).length
        : 0;

  return (
    <div className="space-y-4">
      {step === "upload" && (
        <>
          <Card className="p-6">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">{copy.title}</h2>
                <p className="mt-1 text-sm text-gray-500">{copy.body}</p>
              </div>
              <div className="shrink-0 text-right">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={onTemplate}
                  disabled={downloadingTemplate}
                >
                  {downloadingTemplate ? "Downloading…" : "Download template"}
                </Button>
                {templateError && (
                  <p className="mt-1 text-xs text-danger-600">{templateError}</p>
                )}
              </div>
            </div>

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
                if (dropped) reset(dropped);
              }}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-12 text-center transition ${
                dragOver
                  ? "border-brand-blue-600 bg-brand-blue-50"
                  : "border-gray-300 bg-gray-50 hover:border-brand-blue-300 hover:bg-brand-blue-50/40"
              }`}
            >
              <input
                type="file"
                accept=".csv,text/csv"
                className="sr-only"
                onChange={(e) => reset(e.target.files?.[0] ?? null)}
              />
              <p className="text-sm font-medium text-gray-900">
                Drag a CSV here, or click to choose a file
              </p>
              <p className="mt-1 text-xs text-gray-500">.csv files only</p>
            </label>

            {fileError && <p className="mt-3 text-sm text-danger-600">{fileError}</p>}

            {file && (
              <div className="mt-4 flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5">
                <span className="truncate text-sm font-medium text-gray-900">
                  {file.name}{" "}
                  <span className="text-xs font-normal text-gray-500">
                    {(file.size / 1024).toFixed(1)} KB
                  </span>
                </span>
                <Button variant="ghost" size="sm" onClick={() => reset(null)}>
                  Remove
                </Button>
              </div>
            )}

            {previewError && (
              <p className="mt-4 rounded-lg border border-danger-600/30 bg-danger-50 px-3 py-2.5 text-sm text-danger-600">
                {previewError}
              </p>
            )}
          </Card>

          <div className="flex items-center justify-end">
            <Button variant="primary" onClick={onCheck} disabled={!file || checking}>
              {checking ? "Checking…" : "Check file"}
            </Button>
          </div>
        </>
      )}

      {step === "review" && preview && (
        <>
          {!preview.columns_ok ? (
            <div className="rounded-lg border border-danger-600/40 bg-danger-50 p-4">
              <p className="text-sm font-semibold text-danger-600">
                The file&apos;s columns don&apos;t match the template
              </p>
              <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-danger-600">
                {preview.header_errors.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            </div>
          ) : (
            <>
              {kind === "alumni" && alumniPreview ? (
                <AlumniSummary preview={alumniPreview} />
              ) : friendPreview ? (
                <FriendSummary preview={friendPreview} />
              ) : null}

              {preview.ignored_columns.length > 0 && (
                <p className="text-xs text-gray-500">
                  Ignored columns (not imported): {preview.ignored_columns.join(", ")}
                </p>
              )}

              <ConferenceTable groups={preview.conferences} />

              {kind === "alumni" && alumniPreview ? (
                <AlumniRowsTable
                  rows={alumniPreview.rows}
                  applyAnyway={applyAnyway}
                  onToggle={toggleApplyAnyway}
                />
              ) : friendPreview ? (
                <FriendRowsTable rows={friendPreview.rows} />
              ) : null}
            </>
          )}

          {importError && (
            <p className="rounded-lg border border-danger-600/30 bg-danger-50 px-3 py-2.5 text-sm text-danger-600">
              {importError}
            </p>
          )}

          <div className="flex items-center justify-between gap-3">
            <Button variant="secondary" onClick={() => setStep("upload")}>
              Back
            </Button>
            <Button
              variant="primary"
              onClick={onImport}
              disabled={!preview.columns_ok || willWrite === 0 || importing}
            >
              {importing
                ? "Importing…"
                : kind === "alumni"
                  ? `Add ${plural(willWrite, "attendee")}`
                  : `Import ${plural(willWrite, "friend row")}`}
            </Button>
          </div>
        </>
      )}

      {step === "result" && (
        <>
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-gray-900">Import complete</h2>
            {kind === "alumni" && alumniResult ? (
              <AlumniResultView result={alumniResult} />
            ) : friendResult ? (
              <FriendResultView result={friendResult} />
            ) : null}
          </Card>
          <div className="flex items-center justify-end gap-3">
            <Button
              variant="secondary"
              onClick={() => {
                reset(null);
                setStep("upload");
              }}
            >
              Import another file
            </Button>
            <Button asChild variant="primary">
              <Link href="/events">Go to Events</Link>
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

/* ----------------------------------------------------------- pieces -------- */

function SummaryCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone?: "success" | "danger" | "warning";
}) {
  const valueClass = tone ? TONE_CLASS[tone] : "text-gray-900";
  return (
    <Card className="p-4">
      <span className="block text-xs font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </span>
      <p className={`mt-1.5 text-2xl font-semibold tabular-nums ${valueClass}`}>
        {value}
      </p>
    </Card>
  );
}

function AlumniSummary({ preview }: { preview: ConferenceAlumniPreview }) {
  const s = preview.summary;
  return (
    <div className="grid grid-cols-5 gap-3">
      <SummaryCard label="Rows" value={s.total_rows} />
      <SummaryCard label="Conferences" value={s.conferences} />
      <SummaryCard label="Ready to add" value={s.ready} tone="success" />
      <SummaryCard
        label="Name doesn't match"
        value={s.name_mismatches}
        tone={s.name_mismatches ? "warning" : undefined}
      />
      <SummaryCard
        label="Net ID not found"
        value={s.unknown_net_ids}
        tone={s.unknown_net_ids ? "danger" : undefined}
      />
    </div>
  );
}

function FriendSummary({ preview }: { preview: ConferenceFriendPreview }) {
  const s = preview.summary;
  return (
    <div className="grid grid-cols-5 gap-3">
      <SummaryCard label="Rows" value={s.total_rows} />
      <SummaryCard label="Conferences" value={s.conferences} />
      <SummaryCard label="New friends" value={s.new_friends} tone="success" />
      <SummaryCard label="Existing friends" value={s.existing_friends} tone="success" />
      <SummaryCard
        label="Rejected"
        value={s.rejected + s.existing_alumni}
        tone={s.rejected + s.existing_alumni ? "danger" : undefined}
      />
    </div>
  );
}

function ConferenceTable({ groups }: { groups: ConferenceGroup[] }) {
  if (groups.length === 0) return null;
  return (
    <Card className="overflow-hidden p-0">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
            <th className="px-3 py-2">Conference</th>
            <th className="px-3 py-2">Event</th>
            <th className="px-3 py-2 text-right">Attendees to add</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {groups.map((g) => (
            <tr key={g.conference}>
              <td className="px-3 py-2 font-medium text-gray-900">{g.conference}</td>
              <td className="px-3 py-2 text-gray-700">
                {g.event_exists && g.event_id != null ? (
                  <Link
                    href={`/events/${g.event_id}`}
                    className="text-brand-blue-600 underline hover:text-brand-blue-500"
                  >
                    Existing event
                  </Link>
                ) : (
                  "New event"
                )}
              </td>
              <td className="px-3 py-2 text-right tabular-nums text-gray-900">
                {g.attendees}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

export function AlumniRowsTable({
  rows,
  applyAnyway,
  onToggle,
}: {
  rows: ConferenceAlumniRow[];
  applyAnyway: ReadonlySet<number>;
  onToggle: (row: number) => void;
}) {
  return (
    <Card className="overflow-hidden p-0">
      <div className="max-h-[32rem] overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 z-10 bg-gray-50">
            <tr className="border-b border-gray-200 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
              <th className="w-16 px-3 py-2 text-right">Row</th>
              <th className="px-3 py-2">Net ID</th>
              <th className="px-3 py-2">Name in file</th>
              <th className="px-3 py-2">Conference</th>
              <th className="px-3 py-2">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map((r) => (
              <tr key={r.row} className="align-top">
                <td className="px-3 py-2 text-right tabular-nums text-gray-500">{r.row}</td>
                <td className="px-3 py-2 text-gray-700">{r.net_id || "—"}</td>
                <td className="px-3 py-2 text-gray-900">
                  {r.file_name || "—"}
                  {r.alumni_id != null && (
                    <Link
                      href={`/alumni/${r.alumni_id}`}
                      className="ml-2 text-xs font-medium text-brand-blue-600 underline hover:text-brand-blue-500"
                    >
                      View
                    </Link>
                  )}
                </td>
                <td className="px-3 py-2 text-gray-700">{r.conference || "—"}</td>
                <td className="px-3 py-2">
                  {r.status === "name_mismatch" ? (
                    <div className="rounded-md border border-danger-600/30 bg-danger-50 p-2">
                      <p className="text-xs font-medium text-danger-600">
                        Name doesn&apos;t match: file says {r.file_name || "(blank)"},
                        database has {r.database_name}.
                      </p>
                      <label className="mt-1.5 flex items-center gap-2 text-xs text-gray-700">
                        <input
                          type="checkbox"
                          className="h-4 w-4 rounded border-gray-300 accent-brand-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue-500 focus-visible:ring-offset-1"
                          checked={applyAnyway.has(r.row)}
                          onChange={() => onToggle(r.row)}
                        />
                        Apply anyway
                      </label>
                      {!applyAnyway.has(r.row) && (
                        <p className="mt-1 text-xs text-gray-500">Skipped unless ticked.</p>
                      )}
                    </div>
                  ) : (
                    <>
                      <span
                        className={`text-xs font-semibold ${TONE_CLASS[statusTone(r.status)]}`}
                      >
                        {alumniStatusLabel(r.status)}
                      </span>
                      {r.status !== "ready" && r.message && (
                        <p className="text-xs text-gray-500">{r.message}</p>
                      )}
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function FriendRowsTable({ rows }: { rows: ConferenceFriendRow[] }) {
  return (
    <Card className="overflow-hidden p-0">
      <div className="max-h-[32rem] overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 z-10 bg-gray-50">
            <tr className="border-b border-gray-200 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
              <th className="w-16 px-3 py-2 text-right">Row</th>
              <th className="px-3 py-2">Name</th>
              <th className="px-3 py-2">Contact</th>
              <th className="px-3 py-2">Conference</th>
              <th className="px-3 py-2">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map((r) => (
              <tr key={r.row} className={`align-top ${r.status === "error" ? "bg-danger-50/40" : ""}`}>
                <td className="px-3 py-2 text-right tabular-nums text-gray-500">{r.row}</td>
                <td className="px-3 py-2 text-gray-900">{r.name}</td>
                <td className="px-3 py-2 text-xs text-gray-700">
                  {[r.email, r.phone, r.linkedin_url ? "LinkedIn" : null]
                    .filter(Boolean)
                    .join(" · ") || "—"}
                </td>
                <td className="px-3 py-2 text-gray-700">{r.conference || "—"}</td>
                <td className="px-3 py-2">
                  <span className={`text-xs font-semibold ${TONE_CLASS[statusTone(r.status)]}`}>
                    {friendStatusLabel(r)}
                  </span>
                  {r.status === "existing_friend" && r.friend_alumni_id != null && (
                    <Link
                      href={`/friends/${r.friend_alumni_id}`}
                      className="ml-2 text-xs font-medium text-brand-blue-600 underline hover:text-brand-blue-500"
                    >
                      View
                    </Link>
                  )}
                  {!friendWillImport(r) && r.message && (
                    <p className="text-xs text-gray-500">{r.message}</p>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function EventsWritten({ events }: { events: ConferenceEventResult[] }) {
  if (events.length === 0) return null;
  return (
    <ul className="mt-4 space-y-1 text-sm">
      {events.map((e) => (
        <li key={e.event_id} className="flex items-baseline gap-2 text-gray-700">
          <Link
            href={`/events/${e.event_id}`}
            className="font-medium text-brand-blue-600 underline hover:text-brand-blue-500"
          >
            {e.event_name}
          </Link>
          <span className="text-gray-500">
            {e.created ? "new event" : "existing event"} · {plural(e.attendees_added, "attendee")} added
          </span>
        </li>
      ))}
    </ul>
  );
}

function SkippedList({
  items,
}: {
  items: { row: number; name: string | null; status: string; message: string | null }[];
}) {
  if (items.length === 0) return null;
  return (
    <div className="mt-5 rounded-lg border border-warning-600/30 bg-warning-50 p-4">
      <p className="text-sm font-semibold text-warning-600">
        {plural(items.length, "row")} not added
      </p>
      <ul className="mt-3 max-h-48 space-y-1 overflow-auto text-sm">
        {items.map((i) => (
          <li key={i.row} className="flex items-baseline gap-2 text-gray-700">
            <span className="tabular-nums text-gray-500">Row {i.row}</span>
            <span className="font-medium text-gray-900">{i.name || "—"}</span>
            <span className="text-gray-600">— {i.message ?? i.status}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AlumniResultView({ result }: { result: ConferenceAlumniResult }) {
  const skipped = result.items.filter(
    (i) => i.status !== "added" && i.status !== "added_anyway",
  );
  return (
    <>
      <p className="text-sm text-gray-500">
        {plural(result.added, "attendee")} added
        {result.added_anyway ? ` (${result.added_anyway} applied anyway)` : ""},{" "}
        {plural(result.events_created, "new event")} created.
      </p>
      <EventsWritten events={result.events} />
      <SkippedList items={skipped} />
    </>
  );
}

function FriendResultView({ result }: { result: ConferenceFriendResult }) {
  const skipped = result.items.filter(
    (i) => i.status !== "created" && i.status !== "linked",
  );
  return (
    <>
      <p className="text-sm text-gray-500">
        {plural(result.created, "new friend")} created,{" "}
        {plural(result.linked, "existing friend row")} linked,{" "}
        {plural(result.events_created, "new event")} created.
      </p>
      <EventsWritten events={result.events} />
      <SkippedList items={skipped} />
    </>
  );
}
