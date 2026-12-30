import { isLanguageLevel, type LanguageLevel, type SpokenLanguage } from "@/models/publicProfile";

/**
 * A row of Speaks as edited; a row with either menu still on "Pick one" is not saved. `levelless`: it was stored without
 * a level — the first login asks for none — and stays that way until one is picked.
 */
export type LanguageRow = { key: string; language: string | null; level: LanguageLevel | null; levelless?: boolean };

/** The rows as they are saved. */
export const savedLanguages = (rows: LanguageRow[]): SpokenLanguage[] =>
  rows
    .filter((row) => row.language && (row.level || row.levelless))
    .map((row) => ({ language: row.language!, ...(row.level ? { level: row.level } : {}) }));

/** A stored language as a row. */
export const languageRow = (key: string, stored: SpokenLanguage): LanguageRow => ({
  key,
  language: stored.language,
  level: isLanguageLevel(stored.level) ? stored.level : null,
  levelless: !stored.level,
});
