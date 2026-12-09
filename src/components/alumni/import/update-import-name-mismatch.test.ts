import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { UpdateImportRowReport } from "@/types/alumni";

/**
 * Rendered-output tests for the update import's name-mismatch flag (#734): the
 * real `ChangeTable` rendered to static HTML in Node, so the "Apply anyway"
 * checkbox is proven present on a flagged row and absent everywhere else.
 */

// The wizard module imports the server actions; none run in these tests.
vi.mock("@/app/(app)/alumni/actions", () => ({}));

const { ChangeTable } = await import(
  "@/components/alumni/import/UpdateImportWizard"
);

function row(over: Partial<UpdateImportRowReport> = {}): UpdateImportRowReport {
  return {
    row: 2,
    name: "Bob Jones",
    alumni_id: 1,
    status: "update",
    changes: [{ field: "last_name", section: "core", old: "Doe", new: "Jones" }],
    error: null,
    message: null,
    overwrites_manual_edit: null,
    name_mismatch: null,
    ...over,
  };
}

const render = (rows: UpdateImportRowReport[], ticked: number[] = []) =>
  renderToStaticMarkup(
    createElement(ChangeTable, {
      rows,
      applyAnyway: new Set(ticked),
      onToggleApplyAnyway: () => {},
    }),
  );

describe("ChangeTable name mismatch (#734)", () => {
  const flagged = row({
    name_mismatch: { file_name: "Bob Jones", database_name: "Jane Doe" },
  });

  it("shows the flag text and an unticked Apply anyway checkbox", () => {
    const html = render([flagged]);
    expect(html).toContain(
      "Name doesn&#x27;t match: file says Bob Jones, database has Jane Doe",
    );
    expect(html).toContain("Apply anyway");
    expect(html).toMatch(/type="checkbox"(?![^>]*checked)/);
    expect(html).toContain("Skipped unless ticked.");
  });

  it("reflects a ticked row", () => {
    const html = render([flagged], [2]);
    expect(html).toMatch(/type="checkbox"[^>]*checked/);
    expect(html).not.toContain("Skipped unless ticked.");
  });

  it("shows no flag or checkbox on a row whose name matches", () => {
    const html = render([row()]);
    expect(html).not.toContain("Apply anyway");
    expect(html).not.toContain("checkbox");
  });
});
