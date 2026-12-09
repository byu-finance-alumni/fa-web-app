import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/api-client", () => ({
  ApiClientError: class extends Error {},
  clientGet: vi.fn(),
  clientPostJson: vi.fn(),
}));
vi.mock("@/components/ui/Toast", () => ({
  useToast: () => ({ toast: { success: vi.fn(), error: vi.fn() } }),
}));

import { AlreadyRestartedList } from "./SurveyBulkNewCycle";

describe("AlreadyRestartedList (api#736)", () => {
  it("lists each already-restarted year with its date, in plain text", () => {
    const html = renderToStaticMarkup(
      createElement(AlreadyRestartedList, {
        years: [
          { graduation_year: 2024, restarted_on: "2026-12-02" },
          { graduation_year: 2023, restarted_on: null },
        ],
      }),
    );
    expect(html).toContain("2024: already restarted Dec 2, 2026");
    expect(html).toContain("2023: already restarted recently");
    expect(html).not.toContain("<svg");
  });
  it("renders nothing when no year was restarted", () => {
    expect(
      renderToStaticMarkup(createElement(AlreadyRestartedList, { years: [] })),
    ).toBe("");
  });
});
