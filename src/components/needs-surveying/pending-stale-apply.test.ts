/**
 * Apply refuses a submission that changed after the queue was loaded
 * (fa-web-api #657). A second answer from the same alum merges into the pending
 * one (#655); the card sends back the `submitted_at` it was rendered from, and
 * on a 409 it shows the message with a Reload button instead of applying.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import {
  PENDING_STALE_MESSAGE,
  applyRequestBody,
  staleApplyMessage,
} from "./pending-review";

const read = (relPath: string): string =>
  readFileSync(resolve(process.cwd(), relPath), "utf8");

describe("applyRequestBody", () => {
  it("sends back the submitted_at the card was rendered from, untouched", () => {
    const stamp = "2026-11-20T15:04:05.123456+00:00";
    expect(applyRequestBody({ submitted_at: stamp })).toEqual({
      expected_submitted_at: stamp,
    });
  });
});

describe("staleApplyMessage", () => {
  it("uses the server's message on a 409", () => {
    expect(staleApplyMessage(409, "Changed. Reload.")).toBe("Changed. Reload.");
  });

  it("falls back to its own message when the 409 carries none", () => {
    expect(staleApplyMessage(409, undefined)).toBe(PENDING_STALE_MESSAGE);
    expect(staleApplyMessage(409, "Request failed (409)")).toBe(
      PENDING_STALE_MESSAGE,
    );
  });

  it("is not a stale refusal for any other failure", () => {
    expect(staleApplyMessage(404, "Not found.")).toBeNull();
    expect(staleApplyMessage(500, undefined)).toBeNull();
    expect(staleApplyMessage(undefined, undefined)).toBeNull();
  });
});

describe("the review card", () => {
  const src = read("src/components/needs-surveying/PendingSubmissions.tsx");

  it("posts Apply with the loaded submitted_at", () => {
    expect(src).toMatch(
      /clientPostJson<[^>]+>\(\s*`\/survey\/responses\/\$\{id\}\/apply`,\s*applyRequestBody\(item\)/,
    );
  });

  it("pins the stale message on the card and offers a Reload that refetches", () => {
    expect(src).toContain("staleApplyMessage(err.status, err.message)");
    expect(src).toMatch(/onClick=\{\(\) => reloadStale\(r\.survey_response_id\)\}/);
    expect(src).toMatch(/const reloadStale[\s\S]*?reload\(\);/);
  });

  it("adds no icon to the stale notice (house rule)", () => {
    const block = src.slice(
      src.indexOf("stale.has(r.survey_response_id) ? ("),
      src.indexOf("{r.changes.length === 0 ? ("),
    );
    expect(block).toContain("Reload");
    expect(block).not.toMatch(/<[A-Z][A-Za-z0-9]*\s+aria-hidden/);
  });
});
