import type { LanguageLevel } from "@/models/publicProfile";

/** A row of Speaks as edited; a row with either menu still on "Pick one" is not saved. */
export type LanguageRow = { key: string; language: string | null; level: LanguageLevel | null };
