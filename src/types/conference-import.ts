/**
 * Types for the conference imports under Manage → Import CSV
 * (fa-web-api #741 Conference, #742 Conference Friends).
 *
 * Read from the generated OpenAPI contract so the CI drift guard covers them.
 * Keep in sync with fa-web-api/app/schemas/conference_import.py.
 */

import type { Schema } from "@/types/api";

export type ConferenceGroup = Schema<"ConferenceGroup">;
export type ConferenceEventResult = Schema<"ConferenceEventResult">;

export type ConferenceAlumniRow = Schema<"ConferenceAlumniRow">;
export type ConferenceAlumniPreview = Schema<"ConferenceAlumniPreview">;
export type ConferenceAlumniItem = Schema<"ConferenceAlumniItem">;
export type ConferenceAlumniResult = Schema<"ConferenceAlumniResult">;

export type ConferenceFriendRow = Schema<"ConferenceFriendRow">;
export type ConferenceFriendPreview = Schema<"ConferenceFriendPreview">;
export type ConferenceFriendItem = Schema<"ConferenceFriendItem">;
export type ConferenceFriendResult = Schema<"ConferenceFriendResult">;
