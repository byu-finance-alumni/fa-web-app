"use client";

import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { ImportWizard } from "@/components/alumni/import/ImportWizard";
import { PhotoImportWizard } from "@/components/alumni/import/PhotoImportWizard";
import { UpdateImportWizard } from "@/components/alumni/import/UpdateImportWizard";
import { DonationsImportWizard } from "@/components/donations/DonationsImportWizard";
import { ConferenceImportWizard } from "@/components/events/import/ConferenceImportWizard";

type ImportType =
  | "alumni"
  | "alumni-update"
  | "friends"
  | "conference"
  | "conference-friends"
  | "photos"
  | "pay-it-forward";

type Option = {
  value: ImportType;
  label: string;
  description: string;
};

const ALL_OPTIONS: Option[] = [
  {
    value: "alumni",
    label: "CSV: Alumni",
    description: "Bulk-add alumni from a spreadsheet.",
  },
  {
    // Same wizard as Manage → Update (#610). It lives on its own page too, but
    // someone who came here to import a spreadsheet shouldn't have to know that
    // — the two ways of getting a CSV into the database belong side by side.
    value: "alumni-update",
    label: "CSV: Update existing alumni",
    description:
      "Update profiles that already exist, matched by Net ID. Every change is shown for review before anything is applied.",
  },
  {
    value: "friends",
    label: "CSV: Friends",
    description:
      "Bulk-add or update non-alumni friends of the program from a spreadsheet.",
  },
  {
    // fa-web-api #741.
    value: "conference",
    label: "CSV: Conference",
    description:
      "Add alumni to conferences by Net ID. Columns: Net ID, First name, Last name, Conference (year in the name). Each conference becomes one event.",
  },
  {
    // fa-web-api #742.
    value: "conference-friends",
    label: "CSV: Conference Friends",
    description:
      "Add non-alumni conference attendees. Matches an existing friend on full name + email or phone, otherwise creates one, and adds them to the conference event.",
  },
  {
    value: "photos",
    label: "Photos",
    description:
      "Mass-upload headshots, matched to alumni by the net ID in each filename.",
  },
  {
    value: "pay-it-forward",
    label: "Pay It Forward",
    description: "Bulk-add Pay It Forward donations from a spreadsheet.",
  },
];

/**
 * Import hub (#401). A single entry point that first asks the user which KIND of
 * import to run, then renders the matching wizard inline. Preserves the existing
 * CSV import behavior — it's simply reached by picking "CSV — Alumni".
 *
 * The option list is filtered by role so a user never picks an import the
 * backend would 403: CSV Alumni / CSV Update / Friends / Photos need
 * full_access+; Pay It Forward (donations) needs super_admin, matching the
 * donations import gate. Conference needs `events.import` (it creates events);
 * Conference Friends also needs `alumni.create` (it creates friends). The
 * backend re-enforces every one of these on each request.
 */
export function ImportHub({
  canFullAccess,
  canDonations,
  canConference = false,
  canConferenceFriends = false,
}: {
  /** engineer / super_admin / full_access — the CSV, Friends, and Photos imports. */
  canFullAccess: boolean;
  /** engineer / super_admin — the Pay It Forward (donations) import. */
  canDonations: boolean;
  /** `events.import` — the Conference import (fa-web-api #741). */
  canConference?: boolean;
  /** `events.import` + `alumni.create` — Conference Friends (fa-web-api #742). */
  canConferenceFriends?: boolean;
}) {
  const options = ALL_OPTIONS.filter((o) => {
    if (o.value === "pay-it-forward") return canDonations;
    if (o.value === "conference") return canConference;
    if (o.value === "conference-friends") return canConferenceFriends;
    return canFullAccess;
  });

  const [selected, setSelected] = useState<ImportType>(
    options[0]?.value ?? "alumni",
  );
  const current = options.find((o) => o.value === selected) ?? options[0];

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6 max-w-md">
        <Label htmlFor="import-type" className="mb-1.5">
          What do you want to import?
        </Label>
        <Select
          id="import-type"
          value={selected}
          onChange={(e) => setSelected(e.target.value as ImportType)}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
        {current && (
          <p className="mt-1.5 text-xs text-gray-500">{current.description}</p>
        )}
      </div>

      {selected === "alumni" && <ImportWizard kind="alumni" />}
      {selected === "alumni-update" && <UpdateImportWizard />}
      {selected === "friends" && <ImportWizard kind="friend" />}
      {selected === "conference" && <ConferenceImportWizard kind="alumni" />}
      {selected === "conference-friends" && (
        <ConferenceImportWizard kind="friends" />
      )}
      {selected === "photos" && <PhotoImportWizard />}
      {selected === "pay-it-forward" && <DonationsImportWizard />}
    </div>
  );
}
