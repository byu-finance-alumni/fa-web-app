import Link from "next/link";
import { notFound } from "next/navigation";
import { CircleAlert, Check } from "lucide-react";
import { apiGet, ApiError } from "@/lib/api";
import { readAuthContext } from "@/lib/auth-context";
import { fetchHeadshotUrl } from "@/lib/headshots";
import { safeExternalHref } from "@/lib/urlSafety";
import type { Contact, Profile } from "@/types/profile";
import { employerApplies } from "@/constants/dropdowns";
import { canEditAlumni, isUserAdmin } from "@/constants/roles";
import {
  canAddInteraction,
  canArchiveAlumni,
  canEditAlumniRecord,
  canExportAlumni,
  canManageHeadshots,
  canWriteNotes as canWriteNotesCap,
  canAddProfileNotes as canAddProfileNotesCap,
} from "@/constants/capabilities";
import { Topbar } from "@/components/shell/Topbar";
import { TopbarSearch } from "@/components/shared/TopbarSearch";
import {
  AddEducationButton,
  AddEventButton,
  AddInteractionButton,
  AddLeadershipButton,
  AddRoleButton,
  AddTaskButton,
  ArchiveControls,
  CustomEngagementChipView,
  DoNotContactBanner,
  DoNotContactControl,
  EducationRowActions,
  EmploymentRowActions,
  LeadershipRowActions,
  TagStatusManager,
  TaskCheckbox,
} from "@/components/alumni/ProfileDialogs";
import { chipTone } from "@/components/alumni/tag-tone";
import {
  engagementChipKey,
  engagementChipTitle,
  mergeCustomEngagements,
  type CustomEngagementChip,
  type EngagementHistoryItem,
} from "@/components/alumni/engagement-history";
import { InteractionTimeline } from "@/components/alumni/InteractionTimeline";
import { AlumniProfileTabs } from "@/components/alumni/AlumniProfileTabs";
import { AlumniPayItForwardPanel } from "@/components/donations/AlumniPayItForwardPanel";
import type { AlumniDonations } from "@/types/donations";
import { ProfileNotes } from "@/components/alumni/ProfileNotes";
import { ProfileHistory } from "@/components/alumni/ProfileHistory";
import type { Note } from "@/types/notes";
import { ExportProfileButton } from "@/components/alumni/ExportProfileButton";
import { SendSurveyControl } from "@/components/alumni/SendSurveyControl";
import { surveyBox, type SurveyOneOffPreview } from "@/lib/surveyOneOff";
import { DrawerList } from "@/components/alumni/DrawerList";
import { LoadError } from "@/components/shared/LoadError";
import { MetricCard } from "@/components/shared/MetricCard";
import { ProfileHeadshot } from "@/components/alumni/ProfileHeadshot";
import { ProfileFab, AddNoteButton } from "@/components/alumni/ProfileFab";
import { ProfileLogLauncher } from "@/components/alumni/ProfileLogLauncher";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { designationFullName, splitDesignations } from "@/lib/designations";
import { blankIfNa } from "@/lib/na";
import { parseDuplicateOf } from "@/lib/duplicateNotice";
import { formatPhone } from "@/lib/phone";
import { formatResidenceLocation, formatCityStateCountry } from "@/lib/residence";
import { profileBack, withReturnTo } from "@/lib/returnTo";
import { ReportBackButton } from "@/components/nettreks/ReportBackButton";

/* ----------------------------------------------------------------- helpers */

const fmtDate = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : null;

function monthDay(iso: string | null): { mon: string; day: string } | null {
  if (!iso) return null;
  const d = new Date(iso);
  return {
    mon: d.toLocaleDateString("en-US", { month: "short" }).toUpperCase(),
    day: d.toLocaleDateString("en-US", { day: "2-digit" }),
  };
}

/** Month-level date ("Mon YYYY") for the Pay It Forward summary (#403). The
 *  ledger stores a year + optional month (day is always the 1st), so the day is
 *  never surfaced. Parsed as local time (T00:00:00) so a "YYYY-MM-01" value never
 *  shifts back a month in negative-offset timezones. */
const place = (...parts: (string | null | undefined)[]) =>
  parts.filter(Boolean).join(", ") || null;

/** How many past roles the Overview's Career history panel lists (#691 review).
 *  The panel is a one-column summary sitting beside the two-column current-
 *  employment box, so an uncapped list stretched it well past its neighbour on a
 *  long career. The complete, uncapped history lives on the Employment tab, one
 *  click away via the panel's "View full employment history" link. */
const OVERVIEW_CAREER_HISTORY_LIMIT = 3;

/** Whole-dollar USD (no cents), matching the Pay It Forward panel. `null` (a
 *  withheld/absent amount) renders as an em-dash rather than "$0". */
function money(value: number | null): string {
  if (value === null) return "—";
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

/* -------------------------------------------------------- server components */

/**
 * Compact contact strip rendered in the profile header (#223) — email, phone,
 * and mailing address shown next to the name. Text-only (no icons) per the
 * design rules. Email/phone are actionable links; the address is plain text.
 * Renders nothing when no contact data is on file (the Overview panel still
 * carries the full, field-by-field breakdown).
 */
function HeaderContact({
  contact,
  linkedinUrl,
  canViewContactDetails,
}: {
  contact: Contact | null;
  linkedinUrl: string | null;
  /** Email, phone, and the full mailing address are contact PII — surfaced only
   *  to editors (defense-in-depth for #166; the backend also nulls them for the
   *  view_only role). LinkedIn stays visible to every role. */
  canViewContactDetails: boolean;
}) {
  // Surface a SINGLE contact in the header: the flagged preferred method (#301),
  // else fall back to personal email, then phone. No star here (the preferred
  // star lives on the Overview contact rows below); the "Preferred" label is
  // dropped too. Email/phone are PII (editor-gated); LinkedIn is visible to
  // every role. A gated-away or empty target resolves to null so we never leak
  // PII or point at a blank field.
  //
  // The LinkedIn value is scheme-checked before it can become an href (api
  // #418): the public survey writes this column with no validation of its own,
  // and everything below renders it as a link staff click while signed in. An
  // unusable value drops the link entirely rather than rendering a live one.
  const linkedinHref = safeExternalHref(linkedinUrl);
  let primary: { label: string; value: string; href: string } | null = null;
  switch (contact?.preferred_contact_method) {
    case "personal_email":
      if (canViewContactDetails && contact?.personal_email)
        primary = {
          label: "Personal email",
          value: contact.personal_email,
          href: `mailto:${contact.personal_email}`,
        };
      break;
    case "work_email":
      if (canViewContactDetails && contact?.work_email)
        primary = {
          label: "Work email",
          value: contact.work_email,
          href: `mailto:${contact.work_email}`,
        };
      break;
    case "phone":
      if (canViewContactDetails && contact?.phone)
        primary = {
          label: "Phone",
          value: formatPhone(contact.phone),
          href: `tel:${contact.phone}`,
        };
      break;
    case "linkedin":
      if (linkedinHref)
        primary = { label: "LinkedIn", value: "LinkedIn", href: linkedinHref };
      break;
    default:
      break;
  }

  // No (reachable) preferred method → default to personal email, then phone.
  if (!primary && canViewContactDetails) {
    if (contact?.personal_email)
      primary = {
        label: "Personal email",
        value: contact.personal_email,
        href: `mailto:${contact.personal_email}`,
      };
    else if (contact?.phone)
      primary = {
        label: "Phone",
        value: contact.phone,
        href: `tel:${contact.phone}`,
      };
  }

  if (!primary && !linkedinHref) return null;

  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600">
      {primary ? (
        <a
          href={primary.href}
          target={primary.href.startsWith("http") ? "_blank" : undefined}
          rel={
            primary.href.startsWith("http") ? "noopener noreferrer" : undefined
          }
          className="inline-flex items-center gap-1 font-semibold text-brand-blue-600 hover:text-brand-blue-500"
          title={primary.label}
        >
          {primary.value}
        </a>
      ) : null}
      {/* LinkedIn stays up top (non-PII, visible to every role) unless it's
          already the starred primary. */}
      {linkedinHref && primary?.href !== linkedinHref ? (
        <a
          href={linkedinHref}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-brand-blue-600 hover:text-brand-blue-500"
        >
          LinkedIn
        </a>
      ) : null}
    </div>
  );
}

function Panel({
  title,
  action,
  children,
  className = "",
  contentClassName = "",
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  /** Extra classes on the CardContent body — e.g. to let it grow and center
   *  its content when the card is stretched to fill a column. */
  contentClassName?: string;
}) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {action}
      </CardHeader>
      <CardContent className={contentClassName}>{children}</CardContent>
    </Card>
  );
}

function ContactField({
  label,
  value,
  href,
  hrefLabel,
  preferred = false,
}: {
  label: string;
  value: string | null;
  href?: string;
  hrefLabel?: string;
  /** When true, marks this row as the alumnus's preferred contact method (#301)
   *  with a text star (★) next to the label. */
  preferred?: boolean;
}) {
  // Text-only (no icon chip) per the design rules — the label, the actionable
  // value, and the Send/Call/Open action carry all the meaning.
  return (
    <div className="flex items-start gap-3">
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
          {label}
          {preferred ? (
            <span
              className="ml-1 text-brand-blue-600"
              title="Preferred contact method"
            >
              ★<span className="sr-only"> (preferred)</span>
            </span>
          ) : null}
        </p>
        {value && href ? (
          // The value itself is clickable (mailto:/tel:/https:), not just the
          // Send/Call/Open action on the right.
          <a
            href={href}
            target={href.startsWith("http") ? "_blank" : undefined}
            rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
            className="block truncate text-sm font-medium text-brand-blue-600 hover:text-brand-blue-500"
          >
            {value}
          </a>
        ) : (
          <p
            className={`truncate text-sm ${value ? "text-gray-900" : "text-gray-300"}`}
          >
            {value || "—"}
          </p>
        )}
      </div>
      {value && href ? (
        <a
          href={href}
          target={href.startsWith("http") ? "_blank" : undefined}
          rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
          className="shrink-0 text-xs font-medium text-brand-blue-600 hover:text-brand-blue-500"
        >
          {hrefLabel}
        </a>
      ) : null}
    </div>
  );
}

function EditLink({ href, label = "Edit" }: { href: string; label?: string }) {
  return (
    <Button asChild variant="link" size="sm" className="px-0">
      <Link href={href}>{label}</Link>
    </Button>
  );
}

/** A profile chip. `tone` defaults to `tag` (blue) — the house colour for every
 *  tag, status label and "ways to get involved" chip. Pass a tone only for
 *  chips that are NOT part of that family (e.g. event attendance status), or
 *  use `chipTone(label)` so the Do Not Contact / Deceased rule is applied. */
function EngagementChip({
  children,
  tone = "tag",
  title,
}: {
  children: React.ReactNode;
  tone?: "tag" | "neutral" | "muted" | "danger" | "success" | "warning" | "solid";
  /** Native hover text (Engagement history shows the dates here). */
  title?: string;
}) {
  // "solid" keeps the navy treatment used on the profile; the rest map to the
  // Badge variants directly.
  if (tone === "solid") {
    return (
      <Badge variant="neutral" className="bg-navy-800 text-white" title={title}>
        {children}
      </Badge>
    );
  }
  return (
    <Badge variant={tone} title={title}>
      {children}
    </Badge>
  );
}

/** "Engagement history" row under Tags (fa-web-api #715): what the person has
 *  actually done, derived by the API from their interactions (one chip per
 *  type) and events attended ("NetTrek NYC 2026"); deleting the interaction or
 *  attendance drops the chip. After those come the custom engagements staff
 *  added with "Add engagement" (fa-web-api #744), one chip per label; a viewer
 *  who may remove one clicks the chip to do it. Hover shows the dates. Same
 *  chip style as Tags. Shown to every role that reads the profile, like the
 *  interactions and events it is built from. */
function EngagementHistoryRow({
  items,
  custom,
  alumniId,
}: {
  items: EngagementHistoryItem[];
  custom: CustomEngagementChip[];
  alumniId: number;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
        Engagement history
      </span>
      {items.map((item) => (
        <EngagementChip
          key={engagementChipKey(item)}
          title={engagementChipTitle(item)}
        >
          {item.label}
        </EngagementChip>
      ))}
      {custom.map((chip) => (
        <CustomEngagementChipView key={chip.key} alumniId={alumniId} chip={chip} />
      ))}
      {items.length || custom.length ? null : (
        <span className="text-xs text-gray-400">None yet</span>
      )}
    </div>
  );
}

function avatarColor(seed: string): string {
  const colors = [
    "bg-navy-800",
    "bg-brand-blue-600",
    "bg-royal-700",
    "bg-brand-blue-500",
  ];
  return colors[seed.charCodeAt(0) % colors.length];
}

/* ------------------------------------------------------------------- page -- */

/**
 * Shared alumni / friends profile view (#494).
 *
 * Both `/alumni/[id]` and `/friends/[id]` render this exact component, so a
 * friend's profile always matches an alum's and any change here lands on both —
 * they can never drift. Friend records live in the same `alumni` table, so the
 * data endpoints (`/alumni/{id}/*`) and the edit flow (`/alumni/{id}/edit`) are
 * shared as-is; only `basePath`/`backLabel` differ (the breadcrumb).
 */
export async function AlumniProfileView({
  id,
  basePath = "/alumni",
  backLabel = "Alumni",
  duplicateOf = [],
  from,
}: {
  id: string;
  basePath?: string;
  backLabel?: string;
  /** The raw `?from=` the profile was opened with (#937) — the list to go
   *  back to. Validated here; anything unsafe falls back to `basePath`. */
  from?: string | string[];
  /** Alumni IDs this record now collides with by name + graduation year, handed
   *  over by the save that caused it (#627). Renders the notice below. */
  duplicateOf?: number[];
}) {
  let profile: Profile;
  try {
    profile = await apiGet<Profile>(`/alumni/${id}/profile`);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  }

  // Unified notes (#39): readable by every role; a failure here must not break
  // the whole profile, so the tab degrades on its own. It does NOT fall back to
  // an empty list any more (#688) — "no notes on this alumnus" and "the notes
  // endpoint is down" are opposite facts, and a blank tab used to assert the
  // first when it meant the second.
  let notes: Note[] = [];
  let notesError: ApiError | null = null;
  try {
    notes = await apiGet<Note[]>(
      `/notes?entity_type=alumni&entity_id=${id}`,
    );
  } catch (e) {
    notesError =
      e instanceof ApiError ? e : new ApiError(0, "Failed to load notes.");
  }

  // Possible-duplicate notice (#627): the save that landed here reported that
  // this record now shares a name and graduation year with the records below.
  // Only the IDs travel in the URL, so the names are read back from the API —
  // a hand-edited `?duplicate_of=` can name a real record or nothing at all,
  // never invented text. A failed lookup drops that entry rather than the page.
  const duplicates = (
    await Promise.all(
      duplicateOf.map(async (dupId) => {
        try {
          const d = await apiGet<{
            alumni_id: number;
            first_name: string | null;
            last_name: string | null;
            graduation_year: number | null;
          }>(`/alumni/${dupId}`);
          return d;
        } catch {
          return null;
        }
      }),
    )
  ).filter((d) => d !== null);

  // Pay It Forward giving (#161): only surfaces a tab when this alumnus actually
  // has donations. Readable by every role; dollar amounts arrive pre-gated from
  // the backend (null for non-full-access). A failure just omits the tab.
  let donations: AlumniDonations | null = null;
  try {
    const d = await apiGet<AlumniDonations>(`/donations/alumni/${id}`);
    if (d.donation_count > 0) donations = d;
  } catch {
    /* no donations / endpoint error — the tab is simply not shown */
  }

  // Headshot: a short-lived signed URL for the profile photo, readable by every
  // role (the bucket is private, so the signed URL is the only way to view it).
  // Cached for a slice of the signature's own lifetime so revisiting a profile
  // doesn't re-mint a URL that is still valid; a photo change busts the tag. A
  // failure falls back to the initials avatar — it never breaks the page.
  const headshotUrl = await fetchHeadshotUrl(Number(id));

  // `canEdit` covers editing the EXISTING record + nested data — students get
  // this (mirrors backend require_alumni_edit).
  //
  // The four flags below used to be ONE `canArchive` role check standing in
  // for the blanket `alumni.full` capability. fa-web-api #379
  // split that into per-section capabilities, so each control now asks for the
  // one it actually needs — and asks the CAPABILITY list, not the role, so a
  // grant made in the permission editor is reflected here.
  //
  // `canAdd` (interactions.create) is held by every role by default, including
  // professors (view_only) — see fa-web-api #129/#379. It gates ONLY the
  // add-interaction control; it must never unlock any other edit affordance
  // (alumni record, employment, education, tasks, etc.).
  let canEdit = false;
  let canAdd = false;
  let canArchive = false;
  let canManagePhotos = false;
  let canExport = false;
  let canWriteNotes = false;
  // Adding a note on THIS profile: `notes.create` (students) or `notes.manage`.
  // Narrower than canWriteNotes, which still gates the interaction-level note
  // threads. Edit / delete of a single note follows that note's `can_edit`.
  let canAddProfileNotes = false;
  // Deleting a donation is the donations.manage tier (super_admin+), matching
  // the tightened backend gate.
  let canDeleteDonation = false;
  // Profile-completeness tab is gated by the editable `profile.completeness`
  // capability (default: super_admin + engineer), toggleable per role in the
  // Engineer Console permission editor. NOTE (#189): this is a CLIENT-SIDE
  // DISPLAY gate only — there is no backend endpoint guarded by this capability,
  // and the completeness % is computed here from the already-VIEW-accessible
  // profile. Toggling it hides/shows the tab; it does not protect any data a
  // viewer couldn't already derive. See the matching note in the backend
  // capabilities registry.
  let canViewCompleteness = false;
  // Version history (#45) is the editor tier — the `alumni.edit` capability the
  // backend's GET /alumni/{id}/history checks (student and up by default, never
  // view_only). Asked of the CAPABILITY, not the role, so a permission-editor
  // change is reflected here.
  let canViewHistory = false;
  const auth = await readAuthContext();
  if (auth.status === "ok") {
    const ctx = auth.ctx;
    canEdit = canEditAlumni(ctx.roles);
    canAdd = canAddInteraction(ctx.capabilities);
    canArchive = canArchiveAlumni(ctx.capabilities);
    canManagePhotos = canManageHeadshots(ctx.capabilities);
    canExport = canExportAlumni(ctx.capabilities);
    canWriteNotes = canWriteNotesCap(ctx.capabilities);
    canAddProfileNotes = canAddProfileNotesCap(ctx.capabilities);
    canDeleteDonation = isUserAdmin(ctx.roles);
    canViewCompleteness = (ctx.capabilities ?? []).includes(
      "profile.completeness",
    );
    canViewHistory = canEditAlumniRecord(ctx.capabilities);
  } else if (auth.status === "unavailable") {
    // A 401/403 leaves the flags false — that is the backend telling us this
    // account is view-only, and the reduced profile is correct. A fault is not
    // that answer (#688): rendering an editor's profile with every control
    // stripped, and the contact block blanked as if the record had no email,
    // is a lie about both their access and the data. Hand it to the route error
    // boundary, which is this file's existing idiom for "cannot render
    // honestly" (see the profile fetch above).
    throw auth.httpStatus !== null
      ? new ApiError(auth.httpStatus, "Failed to read your access.")
      : new ApiError(0, "Failed to read your access.");
  }

  // "Send survey" (fa-web-api #669): same gate as the Edit button. The preview
  // says who/where it goes and, for suppressed or unreachable people, why it
  // can't. A failed read just leaves the button off — it never breaks the page.
  let surveyOneOff: SurveyOneOffPreview | null = null;
  if (canEdit) {
    try {
      surveyOneOff = await apiGet<SurveyOneOffPreview>(
        `/survey/alumni/${id}/one-off`,
      );
    } catch {
      surveyOneOff = null;
    }
  }

  // Contact PII (personal/work email, phone, street address, ZIP) is shown only
  // to editors — defense-in-depth for #166. The backend nulls these fields for
  // the view_only role; this keeps the client from rendering them regardless.
  // Directory-like location (city/state/country) and LinkedIn stay visible to
  // every role, matching the backend minimization.
  const canViewContactDetails = canEdit;

  const a = profile.alumni;
  const c = profile.contact;
  const career = profile.current_career;
  const aid = a.alumni_id;
  // Custom engagements (fa-web-api #744), one chip per label. An API that
  // predates them sends no `custom_engagements`; the helper treats that as none.
  const customEngagementChips = mergeCustomEngagements(
    profile.custom_engagements,
  );
  // #937 — Back returns to the list this profile was opened from, filters and
  // all; with no (safe) `from`, to the plain list. The edit screens carry the
  // same `from`, so after a save this button still names the original list.
  const back = profileBack(from, { href: basePath, label: backLabel });
  const editHref = withReturnTo(`/alumni/${aid}/edit`, back.from);
  // Who last touched this profile (#453). `profile_updated_by_name` is resolved
  // server-side from the `profile_updated_by_user_id` actor FK the backend stamps
  // on every write; `profile_updated_by` is the intake sheet's free-text name and
  // is the only thing legacy spreadsheet-sourced rows carry. Empty strings are
  // treated as absent so a blank sheet cell doesn't render "by ".
  const updatedBy = a.profile_updated_by_name || a.profile_updated_by || null;
  // Render-time year, used to flag education the alumnus is STILL pursuing
  // (expected graduation is in the future, or the status says in-progress).
  const nowYear = new Date().getFullYear();
  const name =
    [a.preferred_first_name ?? a.first_name, a.last_name]
      .filter(Boolean)
      .join(" ") || "Alumni";
  const initials =
    (a.preferred_first_name?.[0] ?? a.first_name?.[0] ?? name[0] ?? "?") +
    (a.last_name?.[0] ?? "");
  const recordStatus = a.archived
    ? "Archived"
    : a.deceased
      ? "Deceased"
      : "Active";

  // KPI derivations
  const openTasks = profile.tasks.filter((t) => !t.completed);
  // Most recent completed survey → "Last surveyed" KPI.
  const lastSurveyedIso =
    [...profile.surveys]
      .filter((s) => s.completed_at)
      .sort((x, y) =>
        (y.completed_at ?? "").localeCompare(x.completed_at ?? ""),
      )[0]?.completed_at ?? null;

  // The survey box (#957): filled out → their survey date and name; not →
  // "Last sent". No "Next survey" date any more.
  const box = surveyBox(
    profile.survey_last_submitted_at,
    profile.survey_last_sent_at,
  );

  // Display location (#450): the header leads with the EMPLOYMENT city/state and
  // falls back to the residence (contact) location when
  // that's blank, so retired/unemployed alumni still show a place. Resolved as a
  // pair — a half-filled work location never pairs its city with the residence
  // state. Note the CSV import mirrors the sheet's single (contact) location
  // block onto career.current_city/current_state, so for imported rows both
  // sources hold the same value; they only diverge once a real work location is
  // entered by hand.
  const residencePlace = place(c?.city, c?.state);
  const workPlace = place(career?.current_city, career?.current_state);
  // Residence Location (owner request): the residence is only ever a city and a
  // state, so `contact.city` / `contact.state` / `contact.country` render as ONE
  // line — "Provo, Utah" — instead of a field each. The country is appended only
  // when it is not the US, so an international alum still reads correctly
  // ("Toronto, Ontario, Canada") without every domestic record gaining a
  // redundant ", United States". `null` means nothing is on file and the field
  // STILL renders, showing the page's em-dash: a residence that vanishes when
  // empty is exactly the bug that got reported here before.
  // NOTE: `a.home_country` is the country of ORIGIN — a different column from
  // `c?.country` — and is deliberately NOT part of this line.
  const residenceLocation = formatResidenceLocation(
    c?.city,
    c?.state,
    c?.country,
  );
  // The EMPLOYER's location - same shape, different place. Kept beside the
  // residence deliberately: these two look alike and are constantly confused,
  // and reading them together is the cheapest way to keep them straight.
  const employmentLocation = formatCityStateCountry(
    career?.current_city,
    career?.current_state,
    career?.current_country,
  );
  const headerPlace = workPlace ?? residencePlace;

  // Personal & family card (#531): home country and citizenship are collapsed
  // into a single field. Identical values (the common case) show once; genuinely
  // different values are shown slash-separated ("{home} / {citizenship}"). Blank
  // sides fall back to whichever value is present, or null when both are empty.
  const homeCountry = a.home_country?.trim() || null;
  const citizenship = a.citizenship?.trim() || null;
  const homeCountryCitizenship =
    homeCountry && citizenship
      ? homeCountry === citizenship
        ? homeCountry
        : `${homeCountry} / ${citizenship}`
      : (homeCountry ?? citizenship);

  // What the page SHOWS as the employer (#536): `profile.employer_display`,
  // computed by the backend — the company when there is one, otherwise the
  // employment status for the non-employed statuses (Graduate Student,
  // Military, Not in the Labor Force, Unemployed, Unknown), otherwise null. The
  // rule lives on the backend only, shared with the alumni list and the CSV
  // export, so the page renders the value and computes nothing; the edit form
  // keeps editing the stored `current_employer`. It sits on the aggregate
  // rather than on `current_career` so the fallback still fires when there is
  // no career row at all.
  const employerLabel = profile.employer_display;
  // Career history employment (#367, #691): PAST roles only, most recent first.
  // The current role used to lead this list; it was dropped because it already
  // has two other homes on the page — Current employment contact information
  // beside it (which now names the employer and title outright), and the
  // Employment tab — and the panel is now explicitly a history.
  const previousJobs = [...profile.employment_history]
    .filter((e) => !e.is_current)
    .sort(
      (x, y) =>
        (y.end_year ?? y.start_year ?? 0) - (x.end_year ?? x.start_year ?? 0),
    );
  // The Overview panel shows only the most recent few (#691 review); the
  // Employment tab is the uncapped list. `hasMorePreviousJobs` is what decides
  // whether the panel offers a link onward — with 3 or fewer the list IS the
  // whole history, so pointing at "the full history" would promise nothing new.
  const overviewJobs = previousJobs.slice(0, OVERVIEW_CAREER_HISTORY_LIMIT);
  const hasMorePreviousJobs =
    previousJobs.length > OVERVIEW_CAREER_HISTORY_LIMIT;

  // Graduate degrees & designations box (#399/#405): graduate degree/school from
  // the alumni record, plus held certifications from program engagement (a
  // non-empty free-text value = held) surfaced as their standard abbreviation
  // with a full-name tooltip. `other_designations` is rendered as free text.
  const pe = profile.program_engagement;
  const heldDesignations = [
    pe?.cfp_designation ? "CFP" : null,
    pe?.cfa_designation ? "CFA" : null,
    pe?.cpa_designation ? "CPA" : null,
  ].filter(Boolean) as string[];
  const hasGradContent = Boolean(
    a.graduate_degree ||
      a.graduate_school ||
      a.graduate_graduation_year ||
      heldDesignations.length ||
      a.other_designations,
  );
  // Pay It Forward summary (#403) — always present on the profile payload.
  // `last_donation_amount` / `total_lifetime_amount` are DOLLAR amounts gated
  // server-side (null for callers without full access); `donation_count` and
  // `last_donation_date` stay visible to every role.
  const pif = profile.pay_it_forward;

  // Completeness checks (mirror the Figma checklist)
  const checks: { label: string; ok: boolean }[] = [
    { label: "Profile photo", ok: Boolean(headshotUrl) },
    {
      // #608: for Military / Unemployed / Not in the Labor Force / Graduate
      // Student there is no employer to record — Jake on Military: "the branch
      // does not matter" — so those count as complete here whether or not an
      // employer is on file. Same rule as the backend's missing-employer
      // exemption; without it this score would contradict the Data-quality page
      // for the very same record.
      label: "At least one job",
      ok:
        Boolean(career?.current_employer) ||
        profile.employment_history.length > 0 ||
        !employerApplies(a.employment_status),
    },
    { label: "Email", ok: Boolean(c?.personal_email || c?.work_email) },
    { label: "Cell phone", ok: Boolean(c?.phone) },
    // These read contact.city/state/zip — the alum's RESIDENCE (#440). They
    // were briefly labelled "Company …" because #287 stage 1 rebound the
    // address block to the employer, but residence came back: the survey asks
    // for it and writes contact.city/state/country, the intake sheet has
    // Residence city/state, this page renders those columns as the combined
    // "Residence Location" field below, and staff can now enter them in the
    // Personal edit section. The "Company …" labels contradicted that within one
    // page, so they say residence like everything else that reads these columns.
    // The check keeps the SAME wording as the field it measures. The employer's
    // location is `career.current_*` and is measured nowhere in this list.
    //
    // Relabelled rather than removed: the underlying data is real and wanted,
    // and dropping the checks would shrink the denominator and silently move
    // every alum's completeness score.
    { label: "Residence Location", ok: Boolean(c?.city && c?.state) },
    { label: "Residence ZIP code", ok: Boolean(c?.zip) },
    { label: "LinkedIn", ok: Boolean(a.linkedin_url) },
    { label: "Graduation year", ok: Boolean(a.graduation_year) },
    { label: "Current industry", ok: Boolean(career?.current_industry) },
    { label: "Gender", ok: Boolean(a.gender) },
    { label: "Birthday", ok: Boolean(a.birth_date) },
    { label: "Marital status", ok: Boolean(a.marital_status) },
    { label: "Home country", ok: Boolean(a.home_country) },
    { label: "Work email", ok: Boolean(c?.work_email) },
  ];
  const completeCount = checks.filter((x) => x.ok).length;
  const completeness = Math.round((completeCount / checks.length) * 100);
  const missing = checks.filter((x) => !x.ok);
  // Completeness badge — derived purely from the real filled/total field count
  // above (never a fabricated score). Tone pairs with a text label so we never
  // rely on color alone.
  const completenessTone: "success" | "warning" | "danger" =
    completeness >= 80 ? "success" : completeness >= 50 ? "warning" : "danger";
  const completenessLabel =
    completeness >= 80
      ? "Complete"
      : completeness >= 50
        ? "Needs detail"
        : "Sparse";

  return (
    <>
      {/* Top bar (fixed; only the content below scrolls) */}
      <Topbar
        breadcrumb={[{ label: backLabel, href: basePath }, { label: name }]}
      >
        <TopbarSearch />
      </Topbar>

      <main className="flex-1 overflow-y-auto bg-gray-100 p-4 md:p-6">
        <div className="mx-auto max-w-6xl space-y-4">
          <div>
            <ReportBackButton href={back.href} label={back.label} />
          </div>
          {/* #772 — the record's loudest fact, first, for EVERY role. The red
              `Do Not Contact` chip in the tag row is easy to skim past; this
              says the exclusion in words before anything else on the page. It
              renders nothing when the label is absent. */}
          <DoNotContactBanner name={name} statusLabels={profile.status_labels} />
          {/* #627 — the edit that just saved created a name + graduation-year
              collision. Advisory, never blocking: two alumni genuinely can share
              a name and a year, so this states the fact and links to the other
              record rather than pretending the save was wrong. */}
          {duplicates.length > 0 && (
            <div
              role="status"
              className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
            >
              <p className="font-semibold">
                Saved. This name is now shared.
              </p>
              <p className="mt-1">
                {duplicates.length === 1
                  ? "Another record has the same name and graduation year:"
                  : "Other records have the same name and graduation year:"}
              </p>
              <ul className="mt-2 space-y-1">
                {duplicates.map((d) => (
                  <li key={d.alumni_id}>
                    <Link
                      href={withReturnTo(`${basePath}/${d.alumni_id}`, back.from)}
                      className="font-medium underline underline-offset-2"
                    >
                      {[d.first_name, d.last_name].filter(Boolean).join(" ") ||
                        `Record ${d.alumni_id}`}
                      {d.graduation_year ? ` (Class of ${d.graduation_year})` : ""}
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-2">
                If they are the same person, merge them from the duplicates
                screen. If not, no action is needed.
              </p>
            </div>
          )}
          {/* Mobile header — a clean card: avatar, then name / headline /
              location / contact / tags. No banner; the profile actions live in
              the floating + button (bottom-right). Phone only; the desktop
              header card follows (hidden < md). */}
          <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-card md:hidden">
            {/* Photo on the left, name + everything under it in a column to its
                right. The headshot uses the compact single "Edit photo" control
                so it stays narrow. */}
            <div className="flex items-start gap-4">
              <ProfileHeadshot
                alumniId={aid}
                initialUrl={headshotUrl}
                name={name}
                initials={initials}
                size="h-24 w-24 text-2xl"
                colorClass={avatarColor(initials)}
                canManage={canManagePhotos}
                align="start"
                compactControls
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-semibold text-gray-900">{name}</h2>
                  {recordStatus !== "Active" ? (
                    <Badge variant="muted">
                      <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
                      {recordStatus}
                    </Badge>
                  ) : null}
                </div>
                {/* Headline: current title · employer */}
                {career?.current_title || employerLabel ? (
                  <p className="mt-0.5 text-sm font-medium text-gray-700">
                    {[career?.current_title, employerLabel]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                ) : null}
                {headerPlace ? (
                  <p className="text-sm text-gray-500">{headerPlace}</p>
                ) : null}
                {a.employment_status ? (
                  <p className="text-sm text-gray-500">{a.employment_status}</p>
                ) : null}
                <HeaderContact
                  contact={c}
                  linkedinUrl={a.linkedin_url}
                  canViewContactDetails={canViewContactDetails}
                />

                <div className="mt-3 space-y-2 border-t border-gray-100 pt-3">
                  {(profile.tags.length || profile.status_labels.length) > 0 ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Tags
                      </span>
                      {profile.tags.map((t) => (
                        <EngagementChip key={t} tone={chipTone(t)}>
                          {t}
                        </EngagementChip>
                      ))}
                      {profile.status_labels.map((s) => (
                        <EngagementChip key={s} tone={chipTone(s)}>
                          {s}
                        </EngagementChip>
                      ))}
                    </div>
                  ) : null}
                  <EngagementHistoryRow
                    items={profile.engagement_history}
                    custom={customEngagementChips}
                    alumniId={aid}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Header card — desktop (hidden on phones, which use the LinkedIn
              header above). */}
          <div className="hidden rounded-lg border border-gray-200 bg-white p-5 shadow-card md:block">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div className="flex items-center gap-4">
                <ProfileHeadshot
                  alumniId={aid}
                  initialUrl={headshotUrl}
                  name={name}
                  initials={initials}
                  size="h-48 w-48 text-5xl"
                  colorClass={avatarColor(initials)}
                  canManage={canManagePhotos}
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-3xl font-semibold text-gray-900">{name}</h2>
                    {/* fa-web-app #956: a friend of the program is marked with
                        the word "Friend" as a tag-family badge (UX-UI.md), so
                        it is obvious whose profile this is. Their record
                        number (FRIEND-00042) is no longer shown. No icon. */}
                    {a.is_alumni === false ? (
                      <Badge variant="tag">Friend</Badge>
                    ) : null}
                    {recordStatus !== "Active" ? (
                      <Badge variant="muted">
                        <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
                        {recordStatus}
                      </Badge>
                    ) : null}
                  </div>
                  {/* BYU ID and BYU Net ID removed from the header (#361) — the
                      Net ID now lives in the Personal & family box; the BYU ID
                      number is not rendered in the UI at all. */}
                  {/* Job title on its own line, company name underneath (#363);
                      the job/city icons are removed (#362). */}
                  <div className="mt-1.5 space-y-0.5 text-base text-gray-600">
                    {career?.current_title ? (
                      <p className="font-medium text-gray-900">
                        {career.current_title}
                      </p>
                    ) : null}
                    {employerLabel ? <p>{employerLabel}</p> : null}
                    {headerPlace ? (
                      <p className="text-sm text-gray-500">{headerPlace}</p>
                    ) : null}
                    {/* Employment status (#306) — text-only label. */}
                    {a.employment_status ? (
                      <p className="text-sm text-gray-500">
                        {a.employment_status}
                      </p>
                    ) : null}
                  </div>

                  {/* Contact info lifted into the header (#223): email, phone,
                      and mailing address are visible right next to the name.
                      Text-only (no icons) per the design rules; the full
                      breakdown still lives in the Overview "Contact
                      information" panel. */}
                  <HeaderContact
                    contact={c}
                    linkedinUrl={a.linkedin_url}
                    canViewContactDetails={canViewContactDetails}
                  />
                </div>
              </div>

              {canAdd ? (
                <div className="flex min-w-0 flex-wrap items-center justify-end gap-2 md:max-w-[60%]">
                  {/* Add-interaction is the only header control professors
                      (view_only) get — gated on canAdd. Every other control
                      below stays on canEdit so professors never gain edits to
                      the alumni record, tasks, exports, or archive state. */}
                  <AddInteractionButton alumniId={aid} label="Add interaction" />
                  {canEdit ? (
                    <>
                      <AddTaskButton alumniId={aid} label="Create task" />
                      {/* Export is an audited server endpoint gated on the
                          `alumni.export` capability — the single switch over
                          alumni data leaving the system (#379). */}
                      {canExport ? (
                        <ExportProfileButton
                          alumniId={aid}
                          fileBaseName={`${name.replace(/\s+/g, "-").toLowerCase()}-${aid}`}
                        />
                      ) : null}
                      <Button asChild>
                        <Link href={editHref}>Edit</Link>
                      </Button>
                      {surveyOneOff ? (
                        <SendSurveyControl preview={surveyOneOff} />
                      ) : null}
                      {/* #772 — sets/clears the EXISTING `Do Not Contact`
                          status label (the one the survey already suppresses on)
                          in one click instead of hunting through the status
                          field. Gated on canEdit, which mirrors the backend's
                          RequireAlumniEdit on the status-label routes. */}
                      <DoNotContactControl
                        alumniId={aid}
                        name={name}
                        statusLabels={profile.status_labels}
                      />
                      {canArchive ? (
                        <ArchiveControls
                          alumniId={aid}
                          archived={a.archived}
                          name={name}
                        />
                      ) : null}
                    </>
                  ) : null}
                </div>
              ) : null}
            </div>

            {/* Tags, then Engagement history directly under it (#715). The
                divider sits on the wrapper so it stays when there are no tags. */}
            <div className="mt-4 space-y-2 border-t border-gray-100 pt-4">
              {(profile.tags.length || profile.status_labels.length) > 0 ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Tags
                  </span>
                  {profile.tags.map((t) => (
                    <EngagementChip key={t} tone={chipTone(t)}>
                      {t}
                    </EngagementChip>
                  ))}
                  {profile.status_labels.map((s) => (
                    <EngagementChip key={s} tone={chipTone(s)}>
                      {s}
                    </EngagementChip>
                  ))}
                </div>
              ) : null}
              <EngagementHistoryRow
                items={profile.engagement_history}
                custom={customEngagementChips}
                alumniId={aid}
              />
            </div>
          </div>

          {/* KPI strip — 6 non-sensitive tiles, shown for every role.
              "Graduation Year" shows the BYU graduation_year (#469 — the
              Marriott graduation_class "Class of" value is no longer surfaced,
              to avoid the two sources disagreeing). The industry tile shows the
              primary industry (one of the 15 controlled categories); when the
              alumnus also has a free-text secondary/"Other" detail it splits
              into a stacked tile (top "Industry", bottom "Secondary industry",
              e.g. primary "Other" / secondary "Healthcare"), otherwise it stays
              a plain single-value tile. */}
          <div className="hidden grid-cols-2 gap-3 sm:grid-cols-3 md:grid lg:grid-cols-6">
            <MetricCard
              label="Graduation Year"
              value={a.graduation_year ? String(a.graduation_year) : "—"}
            />
            {career?.current_industry_secondary ? (
              <StackedTile
                topLabel="Industry"
                topValue={career.current_industry ?? "—"}
                bottomLabel="Secondary industry"
                bottomValue={career.current_industry_secondary}
                title={
                  "Primary industry (one of the 15 categories); secondary industry " +
                  'holds any further detail, e.g. primary "Other" with a secondary of "Healthcare".'
                }
              />
            ) : (
              <MetricCard
                label="Industry"
                value={career?.current_industry ?? "—"}
                title="Primary industry (one of the 15 categories)."
              />
            )}
            <MetricCard label="Interactions" value={profile.interaction_count} />
            <MetricCard label="Events attended" value={profile.events.length} />
            {/* Pay It Forward giving (#365/#403) — last gift amount + lifetime
                total, both pre-gated by the backend (Restricted when the caller
                may not see dollar figures; em-dash when there are no gifts). */}
            <StackedTile
              topLabel="Last donated"
              topValue={
                pif.donation_count > 0 ? (
                  pif.last_donation_amount !== null ? (
                    money(pif.last_donation_amount)
                  ) : (
                    <span className="text-gray-400">Restricted</span>
                  )
                ) : (
                  "—"
                )
              }
              bottomLabel="Total given"
              bottomValue={
                pif.donation_count > 0 ? (
                  pif.total_lifetime_amount !== null ? (
                    money(pif.total_lifetime_amount)
                  ) : (
                    <span className="text-gray-400">Restricted</span>
                  )
                ) : (
                  "—"
                )
              }
              title="Pay It Forward giving"
            />
            {/* The survey box (#957), kept as the last tile in the row.

                FILLED OUT: "Last updated" takes the whole box — the date they
                filled out the survey, and THEM as who updated it.

                NOT FILLED OUT: "Last updated" on top as before, "Last sent"
                (the last survey email, class or one-off) at the bottom. No
                "Next survey" date, and no "Mark info confirmed" button here.

                #453: the top reads `updated_at` — the ORM auto-bumps it on
                every write — NOT the hand-typed `profile_updated_date`.
                `updatedBy` prefers the name resolved from
                `profile_updated_by_user_id`, falling back to the free-text
                `profile_updated_by` for legacy spreadsheet rows. */}
            {box.kind === "filled" ? (
              <StackedTile
                topLabel="Last updated"
                topValue={
                  <>
                    {fmtDate(box.filledAt) ?? "—"}
                    <span className="block text-xs font-normal text-gray-500">
                      by {name}
                    </span>
                  </>
                }
                title={`Updated by ${name} on the survey`}
              />
            ) : (
              <StackedTile
                topLabel="Last updated"
                topValue={
                  <>
                    {fmtDate(a.updated_at) ?? "—"}
                    {updatedBy ? (
                      <span className="block text-xs font-normal text-gray-500">
                        by {updatedBy}
                      </span>
                    ) : null}
                  </>
                }
                bottomLabel="Last sent"
                bottomValue={fmtDate(box.lastSentAt) ?? "—"}
                title={updatedBy ? `Updated by ${updatedBy}` : undefined}
              />
            )}
          </div>

          {/* Secondary-nav tabs organize the long profile into Overview /
              Interactions / Education / Tasks. Every panel below is built on the
              server with the already-fetched data and handed to the client tab
              island as props — no fetching, gating, or business logic moves to
              the client. */}
          <AlumniProfileTabs
            overview={
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {/* LEFT column, row 1 — Career history (#399 swapped it with Current
                  employment, which sits on the right; #691 renamed it from
                  "Career snapshot" and dropped the current role from it). PAST
                  roles only, most recent first, drawn from employment history —
                  the panel title now says what the list is, so the old inner
                  "Previous employment" sub-heading went with the current role.
                  Capped at the OVERVIEW_CAREER_HISTORY_LIMIT most recent (#691
                  review); the Employment tab holds the uncapped list. */}
              {/* The panel is the SHORT half of its grid row — the current
                  employment panel next door sets the height — so its content
                  used to bunch at the top over ~80px of dead white (#691
                  review). It is now a flex column (like the dashboard's Quick
                  search card, #594): the roles list takes the leftover height
                  and the onward link is pushed to the bottom edge. */}
              <Panel
                title="Career history"
                action={canEdit ? <EditLink href={editHref} /> : undefined}
                className="flex h-full flex-col lg:col-span-1"
                contentClassName="flex flex-1 flex-col"
              >
                {overviewJobs.length ? (
                  /* Each role takes an equal share of the leftover height
                     rather than the list distributing it as one big gap: the
                     rows read as bands, divided by the same hairline the panel
                     next door uses between its field groups. The share is
                     CAPPED (max-h-32) and the first row stays top-aligned, so
                     the fill degrades sensibly as the list shrinks — see the
                     row classes below. Growth never clips a long wrapped title:
                     a flex item's automatic minimum size is its content, which
                     wins over max-height. */
                  <ol className="flex flex-1 flex-col">
                    {overviewJobs.map((e) => (
                      /* justify-center centres a role in its band so the rhythm
                         stays even, but `first:justify-start` pins the top role
                         where it has always sat, level with the neighbouring
                         panel's first row. With ONE role that combination is
                         the whole point: there is no gap to distribute, so it
                         stays put instead of floating in a tall empty box. */
                      <li
                        key={e.employment_history_id}
                        className="flex max-h-32 flex-1 flex-col justify-center border-b border-gray-100 py-3 first:justify-start first:pt-0 last:border-0 last:pb-0"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-gray-900">
                            {e.employment_title ?? "—"}
                          </p>
                          <span className="shrink-0 text-xs tabular-nums text-gray-500">
                            {e.start_year ?? "—"} – {e.end_year ?? "—"}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">
                          {e.employer_name ?? "—"}
                        </p>
                        {place(e.city, e.state) ? (
                          <p className="mt-0.5 text-xs text-gray-500">
                            {place(e.city, e.state)}
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ol>
                ) : (
                  /* Without the current role on top this panel can now be
                     genuinely empty, so it needs its own empty state rather
                     than a blank box. It centres in the tall box (flex-1) —
                     one short line pinned to the top of all that white was the
                     most obviously broken version of the dead space. */
                  <p className="flex flex-1 items-center justify-center py-6 text-center text-sm text-gray-500">
                    No previous roles on file yet.
                  </p>
                )}
                {/* Link to the full Employment tab, shown only when the cap
                    is actually hiding roles (#691 review) — otherwise the
                    list above IS the whole history and the link would send
                    staff to a tab holding nothing they cannot already see.
                    Deliberately carries NO count: the panel is a summary, and
                    a "View all 5" that has to be recomputed every time a role
                    is added is noise the owner asked us to drop. `mt-auto`
                    keeps it on the bottom edge of the box (#691 review) — it
                    only bites now that the column above it is a flex column
                    with a resolved height.
                    #944: the href is the full profile URL WITH `from`. A bare
                    "?tab=employment" replaced the whole query, `from` included,
                    so the profile's Back then fell to the plain Alumni list. */}
                {hasMorePreviousJobs ? (
                  <Link
                    href={withReturnTo(`${basePath}/${aid}?tab=employment`, back.from)}
                    className="mt-auto pt-4 text-sm font-medium text-brand-blue-600 hover:text-brand-blue-500"
                  >
                    View full employment history →
                  </Link>
                ) : null}
              </Panel>

              {/* RIGHT column, row 1 — Current employment contact information
                  (#366, #399: swapped to the right, keeps its 2-col width). Work
                  email is contact PII (editor-gated); LinkedIn, directory-like
                  company location, and the industry pair (#683) stay visible to
                  every role — industry is already non-sensitive in the KPI
                  strip, which every role sees. */}
              <Panel
                title="Current employment contact information"
                action={canEdit ? <EditLink href={editHref} /> : undefined}
                className="lg:col-span-2"
              >
                {/* Employer + job title (#691 review). #691 pulled the current
                    role out of Career history next door, which left the two
                    facts staff look for first — who the alum works for and what
                    they do — with NO home on the Overview tab at all; they only
                    survived on the Employment tab and in the KPI strip, which is
                    `hidden md:grid`. They lead this panel because everything
                    below is contact detail ABOUT this employer, and they use the
                    same Field row as the rest of it, so a blank reads as the
                    page's standard em-dash. `employerLabel` is the backend's
                    `employer_display` (#536), not the raw column, so a
                    non-employed alum reads "Graduate Student" here under the
                    same "Employer" label — that is the ask, not a second
                    label. */}
                <div className="mb-4 grid grid-cols-1 gap-x-6 gap-y-4 border-b border-gray-100 pb-4 sm:grid-cols-2">
                  <Field label="Employer" value={employerLabel} />
                  <Field
                    label="Job title"
                    value={career?.current_title ?? null}
                  />
                </div>
                {/* Industry pair (#683) — the only industry surface on the whole
                    profile used to be the KPI tile, and that tile printed the
                    words "Secondary industry" ONLY when the value was non-empty.
                    On a record with a blank secondary there was no on-screen
                    evidence the field existed, which is exactly how it got
                    reported as missing. Both fields now render unconditionally
                    with the page's standard em-dash empty state, paired
                    side-by-side in the same order as the Employment edit form,
                    so a blank reads as "empty — click Edit" rather than "no such
                    field". This also gives the profile its first *labelled*
                    primary industry. Deliberately NOT done in the KPI strip: it
                    is `hidden md:grid` (invisible on a narrow window) and its
                    laptop layout was reworked in #676. */}
                <div className="mb-4 grid grid-cols-1 gap-x-6 gap-y-4 border-b border-gray-100 pb-4 sm:grid-cols-2">
                  <Field
                    label="Industry"
                    value={career?.current_industry ?? null}
                  />
                  <Field
                    label="Secondary industry"
                    value={career?.current_industry_secondary ?? null}
                  />
                </div>
                {/* Split into two columns (#profile tweak): work email + the
                    combined Residence Location on the left, the employer's
                    country + ZIP on the right. LinkedIn moved to Personal &
                    family. The left column lost its Company address row when
                    that field was retired (#287) — it was never fed by the
                    intake sheet and was empty for every alum. */}
                <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
                  <div className="space-y-4">
                    {canViewContactDetails ? (
                      <ContactField
                        label="Work email"
                        value={c?.work_email ?? null}
                        href={c?.work_email ? `mailto:${c.work_email}` : undefined}
                        hrefLabel="Send"
                        preferred={c?.preferred_contact_method === "work_email"}
                      />
                    ) : null}
                    {/* The EMPLOYER's location. Residence lives in Personal &
                        family and is a different place entirely - an alum can
                        work in one city and live in another, so showing the
                        residence here (as this panel briefly did) put the wrong
                        address beside the employer's ZIP. */}
                    <Field
                      label="Employment Location"
                      value={employmentLocation}
                    />
                  </div>
                  <div className="space-y-4">
                    <Field label="Company ZIP" value={career?.current_zip ?? null} />
                  </div>
                </div>
                {/* LinkedIn spans the full width at the bottom of the box. The
                    stored text still shows in full — staff need to SEE a bad
                    value to fix it — but only a scheme-checked value becomes a
                    clickable link (api #418). */}
                <div className="mt-4">
                  <ContactField
                    label="LinkedIn profile"
                    value={a.linkedin_url}
                    href={safeExternalHref(a.linkedin_url) ?? undefined}
                    hrefLabel="Open ↗"
                    preferred={c?.preferred_contact_method === "linkedin"}
                  />
                </div>
              </Panel>

              {/* LEFT column, row 2 — Personal & family (#366, #399: shrunk from
                  full width to a 2-col width; #691: swapped to the left, keeping
                  that width, so Graduate degrees takes the 1-col slot on the
                  right). Fields arranged into three columns (#402): contact ·
                  household · identity/origin. Personal email + cell phone are
                  contact PII (editor-gated). Spouse shows the FIRST name only. */}
              <Panel
                title="Personal & family"
                action={canEdit ? <EditLink href={editHref} /> : undefined}
                className="lg:col-span-2"
              >
                <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-3">
                  {/* Col 1: personal email · cell phone · gender */}
                  <div className="space-y-4">
                    {canViewContactDetails ? (
                      <>
                        <ContactField
                          label="Personal email"
                          value={c?.personal_email ?? null}
                          href={
                            c?.personal_email
                              ? `mailto:${c.personal_email}`
                              : undefined
                          }
                          hrefLabel="Send"
                          preferred={
                            c?.preferred_contact_method === "personal_email"
                          }
                        />
                        <ContactField
                          label="Cell phone"
                          value={c?.phone ? formatPhone(c.phone) : null}
                          href={c?.phone ? `tel:${c.phone}` : undefined}
                          hrefLabel="Call"
                          preferred={c?.preferred_contact_method === "phone"}
                        />
                      </>
                    ) : null}
                    <Field label="Gender" value={a.gender} />
                  </div>
                  {/* Col 2: marital status · spouse · birthday */}
                  <div className="space-y-4">
                    <Field label="Marital status" value={a.marital_status} />
                    {/* First name ONLY — never render the spouse's last name.
                        Legacy "N/A" placeholders render as blank (#496). */}
                    <Field label="Spouse" value={blankIfNa(a.spouse_first_name) || null} />
                    <Field label="Birthday" value={fmtDate(a.birth_date)} />
                  </div>
                  {/* Col 3: net id · residence location · home country /
                      citizenship. Home country and citizenship are combined into
                      one field (#531) — shown once when equal,
                      "{home} / {citizenship}" when they differ — and the freed
                      slot shows the alum's residence instead, as the same single
                      "Residence Location" line used above and in the
                      completeness checklist (#440). Home country is ORIGIN and
                      stays its own field; it is never folded into the
                      residence. */}
                  <div className="space-y-4">
                    <Field label="BYU Net ID" value={a.net_id} />
                    <Field
                      label="Residence Location"
                      value={residenceLocation}
                    />
                    <Field
                      label="Home country / Citizenship"
                      value={homeCountryCitizenship}
                    />
                  </div>
                </div>
              </Panel>

              {/* RIGHT column, row 2 — Graduate degrees & designations (#399 new
                  box; #691: swapped to the right, keeping its 1-col width — it
                  no longer sits under Career history). Populated from existing
                  profile fields; designation abbreviations carry a full-name
                  tooltip (#405). Below `lg` the grid is one column, so the swap
                  simply reverses the vertical order of these two boxes. */}
              <Panel
                title="Graduate degrees & designations"
                action={canEdit ? <EditLink href={editHref} /> : undefined}
                className="lg:col-span-1"
              >
                {hasGradContent ? (
                  <div className="space-y-4">
                    {a.graduate_degree ||
                    a.graduate_school ||
                    a.graduate_graduation_year ? (
                      <div className="space-y-4">
                        <Field
                          label="Graduate degree"
                          value={a.graduate_degree}
                        />
                        <Field
                          label="Graduate school"
                          value={a.graduate_school}
                        />
                        <Field
                          label="Graduate graduation year"
                          value={
                            a.graduate_graduation_year != null
                              ? String(a.graduate_graduation_year)
                              : null
                          }
                        />
                      </div>
                    ) : null}
                    {heldDesignations.length ? (
                      <ChipRow label="Designations">
                        {heldDesignations.map((d) => (
                          <EngagementChip key={d}>
                            <DesignationAbbr token={d} />
                          </EngagementChip>
                        ))}
                      </ChipRow>
                    ) : null}
                    {a.other_designations ? (
                      <OtherDesignations text={a.other_designations} />
                    ) : null}
                  </div>
                ) : (
                  <p className="py-6 text-center text-sm text-gray-500">
                    No graduate degrees or designations on file yet.
                  </p>
                )}
              </Panel>


              </div>
            }
            profileCompleteness={
              // Its own tab, gated by the editable `profile.completeness`
              // capability (default super_admin + engineer; toggleable per role
              // in the Engineer Console permission editor). Omitted entirely
              // when the viewer doesn't hold the capability.
              canViewCompleteness ? (
                <Panel title="Profile completeness">
                  <div className="mb-3 flex items-end justify-between">
                    <span className="text-3xl font-semibold tabular-nums text-gray-900">
                      {completeness}%
                    </span>
                    <Badge variant={completenessTone}>
                      {completenessLabel}
                    </Badge>
                  </div>
                  <Progress
                    value={completeness}
                    className="mb-4"
                    barClassName={
                      completenessTone === "success"
                        ? "bg-success-600"
                        : completenessTone === "warning"
                          ? "bg-warning-600"
                          : "bg-danger-600"
                    }
                  />
                  <ul className="space-y-2">
                    {checks.map((ck) => (
                      <li
                        key={ck.label}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="flex items-center gap-2 text-gray-700">
                          {ck.ok ? (
                            <Check className="h-4 w-4 text-success-600" />
                          ) : (
                            <CircleAlert className="h-4 w-4 text-warning-600" />
                          )}
                          {ck.label}
                        </span>
                        <span
                          className={`text-xs font-medium ${ck.ok ? "text-success-600" : "text-warning-600"}`}
                        >
                          {ck.ok ? "Complete" : "Missing"}
                        </span>
                      </li>
                    ))}
                  </ul>
                  {canEdit && missing.length ? (
                    <Button asChild variant="secondary" className="mt-4 w-full">
                      <Link href={editHref}>Add missing info</Link>
                    </Button>
                  ) : null}
                </Panel>
              ) : undefined
            }
            engagement={
              // Engagement & tags is an editor tool — the tab only renders for
              // users who can edit (AlumniProfileTabs omits a tab whose node is
              // undefined), so view-only roles never see it.
              canEdit ? (
                <Panel title="Tags">
                  <div className="space-y-5">
                    <TagStatusManager
                      alumniId={aid}
                      name={name}
                      tags={profile.tags}
                      statusLabels={profile.status_labels}
                    />
                    {/* The nine "ways to get involved" are tags now (#629) and
                        are managed above; this row is the leftover program
                        facts. Guarded on length so an alumnus with none of them
                        doesn't get a bare "Program" label with nothing after
                        it. */}
                    {programChips(profile.program_engagement).length ? (
                      <ChipRow label="Program">
                        {programChips(profile.program_engagement).map((label) => (
                          <EngagementChip key={label}>{label}</EngagementChip>
                        ))}
                      </ChipRow>
                    ) : null}
                  </div>
                </Panel>
              ) : undefined
            }
            interactions={
              /* Interactions timeline (full width) — dedicated #38 deliverable.
                 Interactions only (NOT merged with audit). */
              <InteractionTimeline
                alumniId={aid}
                items={profile.interactions}
                canAdd={canAdd}
                canEdit={canEdit}
                canWriteNotes={canWriteNotes}
              />
            }
            notes={
              /* Unified notes (#39) in their own tab. Visible to every role;
                 adding needs `notes.create` or `notes.manage`; each note's
                 edit / delete follows its `can_edit`. All re-enforced +
                 audit-logged server-side. ProfileNotes renders its own empty state. */
              <Panel title="Notes">
                {notesError ? (
                  <LoadError status={notesError.status} noun="notes" />
                ) : (
                  <ProfileNotes
                    alumniId={aid}
                    notes={notes}
                    canWrite={canAddProfileNotes}
                  />
                )}
              </Panel>
            }
            events={
              /* Recent events / attendance in their own tab (moved off Education).
                 Rendered only when the alumnus has events or the viewer can add
                 them, otherwise the island omits the tab. */
              profile.events.length || canEdit ? (
                <Panel
                  title="Recent events"
                  action={
                    canEdit ? <AddEventButton alumniId={aid} /> : undefined
                  }
                >
                  {profile.events.length ? (
                    <DrawerList
                      title="Recent events"
                      collapsed={5}
                      listClassName="space-y-1"
                      action={
                        canEdit ? <AddEventButton alumniId={aid} /> : undefined
                      }
                    >
                      {profile.events.map((ev) => {
                        const md = monthDay(ev.event_date);
                        return (
                          <li
                            key={ev.event_id}
                            className="flex items-center gap-3 border-b border-gray-100 py-2.5 last:border-0"
                          >
                            <span className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg bg-gray-100 text-center">
                              <span className="text-[9px] font-semibold uppercase text-gray-500">
                                {md?.mon ?? "—"}
                              </span>
                              <span className="text-sm font-semibold tabular-nums text-gray-900">
                                {md?.day ?? "--"}
                              </span>
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium text-gray-900">
                                {ev.event_name}
                              </p>
                              <p className="text-xs text-gray-500">
                                {[ev.event_location, ev.event_type]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </p>
                            </div>
                            {ev.attendance_status ? (
                              <EngagementChip tone="neutral">
                                {ev.attendance_status}
                              </EngagementChip>
                            ) : null}
                          </li>
                        );
                      })}
                    </DrawerList>
                  ) : (
                    <p className="py-6 text-center text-sm text-gray-500">
                      No events attended yet.
                    </p>
                  )}
                </Panel>
              ) : undefined
            }
            conferences={
              /* Conferences list (fa-web-api #741 / #742): one line per
                 conference attended, repeats included — the API never
                 collapses them. Its own tab, separate from the Engagement
                 history chips. Hidden when there are none. */
              profile.conferences.length ? (
                <Panel title="Conferences">
                  <ul>
                    {profile.conferences.map((c, i) => (
                      <li
                        key={`${c.event_id}-${i}`}
                        className="flex items-baseline justify-between gap-3 border-b border-gray-100 py-2.5 last:border-0"
                      >
                        <Link
                          href={`/events/${c.event_id}`}
                          className="text-sm font-medium text-gray-900 hover:text-brand-blue-600 hover:underline"
                        >
                          {c.event_name}
                        </Link>
                        <span className="shrink-0 text-xs tabular-nums text-gray-500">
                          {fmtDate(c.event_date) ?? "No date"}
                        </span>
                      </li>
                    ))}
                  </ul>
                </Panel>
              ) : undefined
            }
            surveys={
              /* `profile.surveys` is DERIVED server-side (#40) from the alum's
                 real survey activity — responses, the send log, and their
                 cohort's campaign — not read from a stored table. So if a row
                 here is missing, wrong, or has no due date, the fix is in
                 `profile._derive_survey_history` in fa-web-api, not here. The
                 tab is hidden entirely when they have no survey activity. */
              profile.surveys.length ? (
                (() => {
                  // Survey summary (#292): most-recent completed survey, the
                  // nearest upcoming/overdue due date, and the latest survey's
                  // status, shown above the full history table.
                  const surveysSorted = [...profile.surveys].sort(
                    (x, y) =>
                      (y.survey_year ?? 0) - (x.survey_year ?? 0) ||
                      (y.survey_due_date ?? "").localeCompare(
                        x.survey_due_date ?? "",
                      ),
                  );
                  // Most-recent completed survey's completion date; fall back
                  // to the newest survey's completed_at (may be null → "—").
                  const lastCompletedIso =
                    lastSurveyedIso ?? surveysSorted[0]?.completed_at ?? null;
                  // Nearest not-yet-completed due date; overdue when < today
                  // (same past-due basis as the table rows below).
                  const nextDue = profile.surveys
                    .filter((s) => !s.completed && !!s.survey_due_date)
                    .sort((x, y) =>
                      (x.survey_due_date ?? "").localeCompare(
                        y.survey_due_date ?? "",
                      ),
                    )[0];
                  const nextDueIso = nextDue?.survey_due_date ?? null;
                  const nextDueOverdue =
                    !!nextDueIso && new Date(nextDueIso) < new Date();
                  const latestSurvey = surveysSorted[0];
                  const latestOverdue =
                    !!latestSurvey &&
                    !latestSurvey.completed &&
                    !!latestSurvey.survey_due_date &&
                    new Date(latestSurvey.survey_due_date) < new Date();
                  const latestStatusTone: "success" | "danger" | "warning" =
                    latestSurvey?.completed
                      ? "success"
                      : latestOverdue
                        ? "danger"
                        : "warning";
                  const latestStatusLabel =
                    latestSurvey?.survey_status ??
                    (latestSurvey?.completed
                      ? "Completed"
                      : latestOverdue
                        ? "Overdue"
                        : "Pending");
                  return (
                    <Panel
                      title="Survey history"
                      action={
                        // Donation link (#295): quick jump to the Pay It Forward
                        // ledger to record a gift. Secondary text-only action.
                        <Button asChild variant="secondary" size="sm">
                          <Link href="/pay-it-forward">
                            Record a Pay It Forward donation
                          </Link>
                        </Button>
                      }
                    >
                      {/* Summary row (#292) — surfaced above the table. */}
                      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <MetricCard
                          label="Last survey completed"
                          value={fmtDate(lastCompletedIso) ?? "—"}
                        />
                        <MetricCard
                          label="Next survey due"
                          value={
                            nextDueIso ? (
                              <span
                                className={
                                  nextDueOverdue
                                    ? "text-danger-600"
                                    : undefined
                                }
                              >
                                {fmtDate(nextDueIso)}
                                {nextDueOverdue ? (
                                  <span className="block text-xs font-semibold">
                                    Overdue
                                  </span>
                                ) : null}
                              </span>
                            ) : (
                              "—"
                            )
                          }
                        />
                        <MetricCard
                          label="Latest survey status"
                          value={
                            <Badge variant={latestStatusTone}>
                              {latestStatusLabel}
                            </Badge>
                          }
                        />
                      </div>
                      <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-200 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                          <th className="px-3 py-2">Year</th>
                          <th className="px-3 py-2">Due date</th>
                          <th className="px-3 py-2">Status</th>
                          <th className="px-3 py-2">Completed</th>
                          <th className="px-3 py-2">Notes</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {[...profile.surveys]
                          .sort(
                            (x, y) =>
                              (y.survey_year ?? 0) - (x.survey_year ?? 0) ||
                              (y.survey_due_date ?? "").localeCompare(
                                x.survey_due_date ?? "",
                              ),
                          )
                          .map((s) => {
                            const overdue =
                              !s.completed &&
                              !!s.survey_due_date &&
                              new Date(s.survey_due_date) < new Date();
                            const tone = s.completed
                              ? "success"
                              : overdue
                                ? "danger"
                                : "warning";
                            const label =
                              s.survey_status ??
                              (s.completed
                                ? "Completed"
                                : overdue
                                  ? "Overdue"
                                  : "Pending");
                            return (
                              <tr key={s.survey_id}>
                                <td className="px-3 py-2 tabular-nums text-gray-900">
                                  {s.survey_year ?? "—"}
                                </td>
                                <td className="px-3 py-2 text-gray-600">
                                  {fmtDate(s.survey_due_date) ?? "—"}
                                </td>
                                <td className="px-3 py-2">
                                  <Badge variant={tone}>{label}</Badge>
                                </td>
                                <td className="px-3 py-2 text-gray-600">
                                  {fmtDate(s.completed_at) ?? "—"}
                                </td>
                                <td className="max-w-xs truncate px-3 py-2 text-gray-500">
                                  {s.survey_notes || "—"}
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                      </div>
                    </Panel>
                  );
                })()
              ) : undefined
            }
            employment={
              <div>
                {/* Employment history — its own tab, full width. Rows are
                    text-only (#690): the 36px letter-avatar circle that used to
                    lead every row is gone, from the current role AND the history
                    rows — dropping only one would have left the current role
                    indented out of line with the rest. The "Current" badge is
                    `tag` (blue), not `success` (green): UX-UI.md puts the whole
                    tag family on blue-50/navy-800 and says never green. The
                    Education tab's "Current" badge is a different meaning (still
                    attending) and deliberately stays green.

                    The list is a plain <ol>, not a DrawerList (#691 review):
                    this tab IS the full employment history, so collapsing it to
                    3 rows behind a "View all N" drawer hid the very thing the
                    reader navigated here for — and offered a way to "view all"
                    to someone already looking at all of it. The Overview panel
                    keeps the summary-and-link job; this one just lists. */}
                <Panel
                  title="Employment history"
                  action={canEdit ? <AddRoleButton alumniId={aid} /> : undefined}
                >
                  {career || profile.employment_history.length ? (
                    <ol className="space-y-1">
                      {/* Current role lives in current-employment (not history),
                          so surface it here so the tab lists the current job. */}
                      {career ? (
                        <li className="border-b border-gray-100 py-3 last:border-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-semibold text-gray-900">
                              {employerLabel ?? "—"}
                              <Badge variant="tag" className="ml-2">
                                Current
                              </Badge>
                            </p>
                            <span className="text-xs tabular-nums text-gray-500">
                              Present
                            </span>
                          </div>
                          <p className="text-sm text-gray-600">
                            {career.current_title ?? "—"}
                          </p>
                          {place(c?.city, c?.state) ? (
                            <p className="text-xs text-gray-500">
                              {place(c?.city, c?.state)}
                            </p>
                          ) : null}
                        </li>
                      ) : null}
                      {profile.employment_history.map((e) => (
                        <li
                          key={e.employment_history_id}
                          className="border-b border-gray-100 py-3 last:border-0"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-semibold text-gray-900">
                              {e.employer_name ?? "—"}
                              {e.is_current ? (
                                <Badge variant="tag" className="ml-2">
                                  Current
                                </Badge>
                              ) : null}
                            </p>
                            <div className="flex shrink-0 items-center gap-2">
                              <span className="text-xs tabular-nums text-gray-500">
                                {e.start_year ?? "—"} –{" "}
                                {e.is_current ? "Present" : (e.end_year ?? "—")}
                              </span>
                              {canEdit ? (
                                <EmploymentRowActions alumniId={aid} row={e} />
                              ) : null}
                            </div>
                          </div>
                          <p className="text-sm text-gray-600">
                            {e.employment_title ?? "—"}
                          </p>
                          <p className="text-xs text-gray-500">
                            {[e.employment_industry, place(e.city, e.state)]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="py-6 text-center text-sm text-gray-500">
                      No employment history recorded yet.
                    </p>
                  )}
                </Panel>
              </div>
            }
            education={(() => {
              // Equal-height panels (#235-adjacent request): collect every
              // panel that should render, then lay them out in a 2-column grid
              // so panels sharing a row stretch to the tallest one (bottoms
              // align) regardless of how much data each holds. Leadership now
              // lives in this same grid instead of a fixed side rail, so the
              // layout no longer reshapes based on which data is present. A
              // lone panel spans full width instead of sitting at half width.
              const panels: React.ReactNode[] = [];

              // The Graduate program lives on top-level alumni fields (edited via
              // the profile's Graduate section), not in the education_history
              // list — but staff expect it on the Education tab too. Surface it as
              // an entry here, flagged "Current" when the expected grad year is in
              // the future (still attending).
              const hasGrad = Boolean(a.graduate_degree || a.graduate_school);
              const gradCurrent =
                typeof a.graduate_graduation_year === "number" &&
                a.graduate_graduation_year > nowYear;

              if (profile.education.length || hasGrad || canEdit) {
                panels.push(
                  <Panel
                    key="education"
                    title="Education"
                    className="flex h-full flex-col"
                    contentClassName="flex-1"
                    action={
                      canEdit ? <AddEducationButton alumniId={aid} /> : undefined
                    }
                  >
                    {profile.education.length || hasGrad ? (
                      <DrawerList
                        title="Education"
                        collapsed={3}
                        listClassName="space-y-1"
                        action={
                          canEdit ? (
                            <AddEducationButton alumniId={aid} />
                          ) : undefined
                        }
                      >
                        {hasGrad ? (
                          <li className="border-b border-gray-100 py-3 last:border-0">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-semibold text-gray-900">
                                  {a.graduate_degree ?? a.graduate_school}
                                </p>
                                {a.graduate_degree && a.graduate_school ? (
                                  <p className="text-sm text-gray-600">
                                    {a.graduate_school}
                                  </p>
                                ) : null}
                                <p className="mt-0.5 text-xs text-gray-500">
                                  Graduate program
                                </p>
                              </div>
                              <div className="flex shrink-0 items-center gap-2">
                                {gradCurrent ? (
                                  <Badge variant="success">Current</Badge>
                                ) : null}
                                {a.graduate_graduation_year ? (
                                  <Badge variant="neutral">
                                    {a.graduate_graduation_year}
                                  </Badge>
                                ) : null}
                              </div>
                            </div>
                          </li>
                        ) : null}
                        {profile.education.map((ed) => {
                          // Lead with the degree + major (what people scan
                          // for); fall back to the university when no degree is
                          // recorded so the row is never blank (#221).
                          const degreeLine =
                            [ed.degree, ed.major].filter(Boolean).join(" · ") ||
                            null;
                          const meta = [
                            ed.college,
                            ed.department,
                            ed.degree_status,
                          ]
                            .filter(Boolean)
                            .join(" · ");
                          // "Current" = still attending: an expected graduation
                          // year in the future, OR a status that reads as
                          // in-progress (and not already completed/graduated).
                          const status = (ed.degree_status ?? "").toLowerCase();
                          const stillAttending =
                            (typeof ed.degree_year === "number" &&
                              ed.degree_year > nowYear) ||
                            (/in.?progress|enrolled|pursuing|ongoing|attending|expected|anticipated|current/.test(
                              status,
                            ) &&
                              !/complet|graduat|finished|awarded|conferred/.test(
                                status,
                              ));
                          return (
                            <li
                              key={ed.education_id}
                              className="border-b border-gray-100 py-3 last:border-0"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-semibold text-gray-900">
                                    {degreeLine ?? ed.university ?? "—"}
                                  </p>
                                  {degreeLine && ed.university ? (
                                    <p className="text-sm text-gray-600">
                                      {ed.university}
                                    </p>
                                  ) : null}
                                  {meta ? (
                                    <p className="mt-0.5 text-xs text-gray-500">
                                      {meta}
                                    </p>
                                  ) : null}
                                </div>
                                <div className="flex shrink-0 items-center gap-2">
                                  {stillAttending ? (
                                    <Badge variant="success">Current</Badge>
                                  ) : null}
                                  {ed.degree_year ? (
                                    <Badge variant="neutral">
                                      {ed.degree_year}
                                    </Badge>
                                  ) : null}
                                  {canEdit ? (
                                    <EducationRowActions
                                      alumniId={aid}
                                      row={ed}
                                    />
                                  ) : null}
                                </div>
                              </div>
                            </li>
                          );
                        })}
                      </DrawerList>
                    ) : (
                      <p className="py-6 text-center text-sm text-gray-500">
                        No education on file yet.
                      </p>
                    )}
                  </Panel>,
                );
              }

              // Finance Society leadership — now a grid peer (was a side
              // rail); still hidden entirely when there's no leadership.
              if (profile.leadership.length) {
                panels.push(
                  <Panel
                    key="leadership"
                    title="Finance Society leadership"
                    className="flex h-full flex-col"
                    contentClassName="flex-1"
                    action={
                      canEdit ? (
                        <AddLeadershipButton alumniId={aid} />
                      ) : undefined
                    }
                  >
                    <DrawerList
                      title="Finance Society leadership"
                      collapsed={3}
                      listClassName="space-y-1"
                      action={
                        canEdit ? (
                          <AddLeadershipButton alumniId={aid} />
                        ) : undefined
                      }
                    >
                      {profile.leadership.map((le) => (
                        <li
                          key={le.finance_society_leadership_id}
                          className="flex items-center gap-3 border-b border-gray-100 py-2.5 last:border-0"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-gray-900">
                              {le.leadership_role}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <span className="text-xs tabular-nums text-gray-500">
                              {le.role_year ?? "—"}
                            </span>
                            {canEdit ? (
                              <LeadershipRowActions alumniId={aid} row={le} />
                            ) : null}
                          </div>
                        </li>
                      ))}
                    </DrawerList>
                  </Panel>,
                );
              }

              // Additional education — top-level school/program names (#47).
              // graduate_degree stays in the Graduate degrees & designations
              // panel on the Overview tab; these are
              // the secondary-education fields. Only rendered when at least
              // one has a value, and each row is suppressed when empty.
              if (
                [
                  a.mba_program,
                  a.law_school,
                  a.medical_school,
                  a.graduate_school,
                ].some(Boolean)
              ) {
                panels.push(
                  <Panel
                    key="additional-education"
                    title="Additional education"
                    className="flex h-full flex-col"
                    contentClassName="flex-1"
                  >
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {a.mba_program ? (
                        <Field label="MBA program" value={a.mba_program} />
                      ) : null}
                      {a.law_school ? (
                        <Field label="Law school" value={a.law_school} />
                      ) : null}
                      {a.medical_school ? (
                        <Field
                          label="Medical school"
                          value={a.medical_school}
                        />
                      ) : null}
                      {a.graduate_school ? (
                        <Field
                          label="Graduate school"
                          value={a.graduate_school}
                        />
                      ) : null}
                    </div>
                  </Panel>,
                );
              }

              // Secondary affiliations — narrative free-text (#47). Only
              // rendered when at least one field has a value; empty fields
              // are suppressed.
              if (
                [
                  a.startup_involvement,
                  a.advisory_roles,
                  a.secondary_employment,
                ].some(Boolean)
              ) {
                panels.push(
                  <Panel
                    key="secondary-affiliations"
                    title="Secondary affiliations"
                    className="flex h-full flex-col"
                    contentClassName="flex-1"
                  >
                    <div className="space-y-4">
                      {a.startup_involvement ? (
                        <ProfileNote
                          label="Startup involvement"
                          value={a.startup_involvement}
                        />
                      ) : null}
                      {a.advisory_roles ? (
                        <ProfileNote
                          label="Advisory roles"
                          value={a.advisory_roles}
                        />
                      ) : null}
                      {a.secondary_employment ? (
                        <ProfileNote
                          label="Secondary employment"
                          value={a.secondary_employment}
                        />
                      ) : null}
                    </div>
                  </Panel>,
                );
              }

              return (
                <div
                  className={
                    panels.length === 1
                      ? ""
                      : "grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-stretch"
                  }
                >
                  {panels}
                </div>
              );
            })()}
            designations={(() => {
              // Other Designations tab (#307): the free-text `other_designations`
              // field plus the free-text CFA/CFP/CPA certifications (from
              // program_engagement) shown for context. Each designation stores
              // its own label (e.g. "CFA all 3 levels"), so render the value
              // verbatim when present. Renders a friendly empty state when
              // nothing is on file, so the tab always appears.
              const pe = profile.program_engagement;
              const certs = [
                pe?.cfa_designation || null,
                pe?.cfp_designation || null,
                pe?.cpa_designation || null,
              ].filter(Boolean) as string[];
              return (
                <Panel title="Designations">
                  {a.other_designations || certs.length ? (
                    <div className="space-y-5">
                      {a.other_designations ? (
                        <ProfileNote
                          label="Other designations"
                          value={a.other_designations}
                        />
                      ) : null}
                      {certs.length ? (
                        <ChipRow label="Certifications">
                          {certs.map((cert) => (
                            <EngagementChip key={cert}>{cert}</EngagementChip>
                          ))}
                        </ChipRow>
                      ) : null}
                    </div>
                  ) : (
                    <p className="py-6 text-center text-sm text-gray-500">
                      No designations on file yet.
                    </p>
                  )}
                </Panel>
              );
            })()}
            tasks={
              /* Open tasks — visible to admins (full_access / super_admin) only.
                 Rendered only when canEdit so the Tasks tab itself is omitted for
                 view-only roles (the island skips a tab with no node). */
              canEdit ? (
                <Panel
                  title={`Open tasks (${openTasks.length})`}
                  action={
                    <AddTaskButton alumniId={aid} label="+ New task" />
                  }
                >
                  {openTasks.length ? (
                    <ul className="space-y-3">
                      {openTasks.map((t) => {
                        const overdue =
                          t.due_date && new Date(t.due_date) < new Date();
                        return (
                          <li key={t.follow_up_task_id} className="flex gap-3">
                            <TaskCheckbox
                              alumniId={aid}
                              taskId={t.follow_up_task_id}
                              completed={t.completed}
                              disabled={!canEdit}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-sm font-medium text-gray-900">
                                  {t.task_title ?? "Untitled task"}
                                </p>
                                <Badge
                                  variant={overdue ? "warning" : "neutral"}
                                  className="shrink-0"
                                >
                                  {overdue ? "Overdue · " : ""}
                                  {t.due_date ? fmtDate(t.due_date) : "No date"}
                                </Badge>
                              </div>
                              {t.assigned_to ? (
                                <p className="text-xs text-gray-500">
                                  Assigned to {t.assigned_to}
                                </p>
                              ) : null}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="py-6 text-center text-sm text-gray-500">
                      No open tasks.
                    </p>
                  )}
                </Panel>
              ) : undefined
            }
            payItForward={
              // Only present when the alumnus has donations; shown to every role
              // (amounts gated server-side). The tab is omitted otherwise.
              donations ? (
                // Per-gift delete is now the donations.manage tier (super_admin+),
                // matching the tightened DELETE /donations/{id} gate (#296).
                <AlumniPayItForwardPanel
                  data={donations}
                  canDelete={canDeleteDonation}
                />
              ) : undefined
            }
            history={
              // Read-only change history (#45), editors only. The panel
              // fetches its own pages when the tab is opened.
              canViewHistory ? (
                <Panel title="History">
                  <ProfileHistory alumniId={aid} />
                </Panel>
              ) : undefined
            }
          />
        </div>

        {/* Floating action button (mobile only) — hosts every profile action;
            the desktop header keeps its inline action row. Shown whenever the
            viewer has at least the add-interaction capability. */}
        {canAdd ? (
          <ProfileFab>
            <AddInteractionButton alumniId={aid} label="Add interaction" />
            {canAddProfileNotes ? <AddNoteButton /> : null}
            {canEdit ? (
              <>
                <AddTaskButton alumniId={aid} label="Create task" />
                <Button asChild>
                  <Link href={editHref}>Edit</Link>
                </Button>
                {surveyOneOff ? <SendSurveyControl preview={surveyOneOff} /> : null}
                {canExport ? (
                  <ExportProfileButton
                    alumniId={aid}
                    fileBaseName={`${name.replace(/\s+/g, "-").toLowerCase()}-${aid}`}
                  />
                ) : null}
                <DoNotContactControl
                  alumniId={aid}
                  name={name}
                  statusLabels={profile.status_labels}
                />
                {canArchive ? (
                  <ArchiveControls
                    alumniId={aid}
                    archived={a.archived}
                    name={name}
                  />
                ) : null}
              </>
            ) : null}
          </ProfileFab>
        ) : null}

        {/* Handles the Home quick-log deep-link (?log=interaction|note). */}
        <ProfileLogLauncher
          alumniId={aid}
          canAdd={canAdd}
          canWriteNotes={canAddProfileNotes}
        />
      </main>
    </>
  );
}

/* ----------------------------------------------------- small server helpers */

/** A KPI-strip tile with two stacked label/value rows (top + bottom), matching
 *  the MetricCard surface. Used for the combined "Last updated / Next survey"
 *  tile (#364) and the "Pay It Forward" giving tile (#365). */
function StackedTile({
  topLabel,
  topValue,
  bottomLabel,
  bottomValue,
  title,
}: {
  topLabel: string;
  topValue: React.ReactNode;
  /** Omit both to let the top block take the whole box (#957). */
  bottomLabel?: string;
  bottomValue?: React.ReactNode;
  title?: string;
}) {
  return (
    <div
      className="flex h-full flex-col justify-center gap-2 rounded-lg border border-gray-200 bg-white p-4 shadow-card"
      title={title}
    >
      <div>
        <p className="text-center text-xs font-semibold uppercase tracking-wide text-gray-500">
          {topLabel}
        </p>
        <p className="mt-0.5 text-center text-sm font-semibold tabular-nums text-gray-900">
          {topValue}
        </p>
      </div>
      {bottomLabel ? (
        <div className="border-t border-gray-100 pt-2">
          <p className="text-center text-xs font-semibold uppercase tracking-wide text-gray-500">
            {bottomLabel}
          </p>
          <p className="mt-0.5 text-center text-sm font-semibold tabular-nums text-gray-900">
            {bottomValue}
          </p>
        </div>
      ) : null}
    </div>
  );
}

function Field({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </p>
      <p className={`text-sm ${value ? "text-gray-900" : "text-gray-300"}`}>
        {value || "—"}
      </p>
    </div>
  );
}

/** Read-only display for a narrative free-text field — preserves the author's
 * line breaks (whitespace-pre-wrap). Callers only render it when `value` is
 * present, so there is no empty state. */
function ProfileNote({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </p>
      <p className="whitespace-pre-wrap text-sm text-gray-900">{value}</p>
    </div>
  );
}

/** Renders a designation abbreviation with a full-name tooltip on hover (#405).
 *  Uses a native `<abbr title>` — accessible, text-only, no dependency, matching
 *  the app's existing `title=` tooltip convention. Unknown tokens render as plain
 *  text with no tooltip. */
function DesignationAbbr({ token }: { token: string }) {
  const full = designationFullName(token);
  if (!full) return <>{token}</>;
  return (
    <abbr title={full} className="cursor-help no-underline">
      {token}
    </abbr>
  );
}

/** Free-text `other_designations` (#405) rendered token-by-token so recognized
 *  designations (e.g. "Series 7") pick up a full-name tooltip. When the value
 *  has no delimiters it falls back to a single plain (line-break-preserving)
 *  block. */
function OtherDesignations({ text }: { text: string }) {
  const tokens = splitDesignations(text);
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
        Other designations
      </p>
      {tokens.length > 1 ? (
        <p className="text-sm text-gray-900">
          {tokens.map((tok, i) => (
            <span key={`${tok}-${i}`}>
              {i > 0 ? ", " : ""}
              <DesignationAbbr token={tok} />
            </span>
          ))}
        </p>
      ) : (
        <p className="whitespace-pre-wrap text-sm text-gray-900">
          <DesignationAbbr token={text.trim()} />
        </p>
      )}
    </div>
  );
}

function ChipRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="shrink-0 whitespace-nowrap pt-0.5 text-xs font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </span>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

/** The program facts that are NOT tags.
 *
 * This used to render five of the nine "ways to get involved" — the other four
 * (help at an event, host a case competition, sponsor a company event, mentor
 * for Women in Finance) could be answered on the survey and then appeared
 * nowhere, which is the bug #629 was filed for. All nine are now tags backed by
 * their engagement flag, so they arrive in `profile.tags` and render in the
 * header Tags row, which EVERY role sees — the chips below live in an
 * editor-only tab, so view-only users could never see them at all.
 *
 * Listing the nine here as well would print them twice in the same panel, right
 * next to the tag manager that now owns them. What is left is the program facts
 * with no tag of their own: the two "we hired one of your students" flags (also
 * previously invisible) and the free-text designations. */
function programChips(p: Profile["program_engagement"]): string[] {
  if (!p) return [];
  const flags: [boolean, string][] = [
    [p.hired_finance_intern, "Hired a finance intern"],
    [p.hired_finance_full_time, "Hired a finance student full-time"],
  ];
  const chips = flags.filter(([on]) => on).map(([, label]) => label);
  // Free-text designations render their stored value (e.g. "CFA all 3 levels").
  for (const designation of [
    p.cfa_designation,
    p.cfp_designation,
    p.cpa_designation,
  ]) {
    if (designation) chips.push(designation);
  }
  return chips;
}

/* -------------------------------------------------------------- route entry -- */

/** `/alumni/[id]` — the alumni profile. Renders the shared view. The friends
 *  route (`/friends/[id]`) renders the same `AlumniProfileView` so the two never
 *  diverge (#494). */
export default async function AlumniProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    duplicate_of?: string | string[];
    from?: string | string[];
  }>;
}) {
  const { id } = await params;
  const { duplicate_of, from } = await searchParams;
  return (
    <AlumniProfileView
      id={id}
      basePath="/alumni"
      backLabel="Alumni"
      duplicateOf={parseDuplicateOf(duplicate_of)}
      from={from}
    />
  );
}
