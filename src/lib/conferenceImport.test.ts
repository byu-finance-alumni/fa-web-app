import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import {
  alumniStatusLabel,
  alumniWillAdd,
  applyAnywayValue,
  friendStatusLabel,
  friendWillImport,
} from "@/lib/conferenceImport";
import type {
  ConferenceAlumniRow,
  ConferenceFriendRow,
} from "@/types/conference-import";

/** Conference imports (fa-web-api #741 / #742). Fake names only. */

// The wizard imports server actions; none run here.
vi.mock("@/app/(app)/admin/import/conference-actions", () => ({}));

function alum(over: Partial<ConferenceAlumniRow> = {}): ConferenceAlumniRow {
  return {
    row: 2,
    net_id: "ab1",
    first_name: "Ann",
    last_name: "Bee",
    conference: "2026 Real Estate Conference",
    status: "ready",
    alumni_id: 1,
    file_name: "Ann Bee",
    database_name: "Ann Bee",
    message: null,
    ...over,
  };
}

function friend(over: Partial<ConferenceFriendRow> = {}): ConferenceFriendRow {
  return {
    row: 2,
    name: "Pat Example",
    first_name: "Pat",
    last_name: "Example",
    email: "pat@example.org",
    phone: null,
    linkedin_url: null,
    conference: "2026 Real Estate Conference",
    status: "new_friend",
    friend_alumni_id: null,
    friend_id: null,
    same_as_row: null,
    message: null,
    ...over,
  };
}

describe("alumni conference import helpers", () => {
  const rows = [
    alum({ row: 2 }),
    alum({ row: 3, status: "name_mismatch", file_name: "Zed Wye" }),
    alum({ row: 4, status: "unknown_net_id", alumni_id: null }),
    alum({ row: 5, status: "name_mismatch" }),
  ];

  it("counts only ready rows plus ticked name mismatches", () => {
    expect(alumniWillAdd(rows, new Set())).toBe(1);
    expect(alumniWillAdd(rows, new Set([3]))).toBe(2);
    // A tick on a row that is not a mismatch adds nothing.
    expect(alumniWillAdd(rows, new Set([4]))).toBe(1);
  });

  it("sends only ticked mismatch rows, sorted", () => {
    expect(applyAnywayValue(rows, new Set([5, 3, 4]))).toBe("3,5");
    expect(applyAnywayValue(rows, new Set())).toBe("");
  });

  it("labels every status in plain words", () => {
    expect(alumniStatusLabel("unknown_net_id")).toBe("Net ID not found");
    expect(alumniStatusLabel("name_mismatch")).toBe("Name doesn't match");
  });
});

describe("friends conference import helpers", () => {
  it("labels and filters rows", () => {
    expect(friendStatusLabel(friend({ same_as_row: 2, row: 3 }))).toBe(
      "New friend (same as row 2)",
    );
    expect(
      friendStatusLabel(friend({ status: "existing_friend", friend_id: "FRIEND-00041" })),
    ).toBe("Existing friend FRIEND-00041");
    expect(friendWillImport(friend())).toBe(true);
    expect(friendWillImport(friend({ status: "error" }))).toBe(false);
    expect(friendWillImport(friend({ status: "existing_alumnus" }))).toBe(false);
  });
});

describe("AlumniRowsTable", () => {
  it("shows Apply anyway only on a name-mismatch row", async () => {
    const { AlumniRowsTable } = await import(
      "@/components/events/import/ConferenceImportWizard"
    );
    const html = renderToStaticMarkup(
      createElement(AlumniRowsTable, {
        rows: [
          alum({ row: 2 }),
          alum({ row: 3, status: "name_mismatch", file_name: "Zed Wye" }),
        ],
        applyAnyway: new Set<number>(),
        onToggle: () => {},
      }),
    );
    expect(html.match(/Apply anyway/g)?.length).toBe(1);
    expect(html).toContain("file says Zed Wye");
    expect(html).toContain("Skipped unless ticked.");
  });
});
