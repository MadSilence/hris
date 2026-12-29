"use client";

import * as React from "react";
import { rowKey } from "@/lib/rowKey";
import { isLanguageLevel, type SpokenLanguage } from "@/models/publicProfile";
import { LanguagesEditor } from "./LanguagesEditor";
import { SpeaksColumn } from "./SpeaksColumn";
import type { LanguageRow } from "./languageRow";

/** The Languages field's records — `{language, level}` — as the list Speaks shows; a record missing either is left out. */
export function languagesOfRecords(value: unknown): SpokenLanguage[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((r) => (r && typeof r === "object" ? (r as Record<string, unknown>) : {}))
    .map((r) => ({ language: String(r.language ?? "").trim(), level: String(r.level ?? "").trim() }))
    .filter((l) => l.language && l.level);
}

const rowsOf = (value: unknown): LanguageRow[] =>
  languagesOfRecords(value).map((l) => ({
    key: rowKey(),
    language: l.language,
    level: isLanguageLevel(l.level) ? l.level : null,
  }));

const recordsOf = (rows: LanguageRow[]) =>
  rows.filter((r) => r.language && r.level).map((r) => ({ language: r.language!, level: r.level! }));

/** Languages wherever the field is shown on its own — Personal info, the welcome: as Speaks shows them. */
export const LanguagesAttributeView: React.FC<{ value: unknown }> = ({ value }) => (
  <SpeaksColumn languages={languagesOfRecords(value)} />
);

/**
 * Languages wherever the field is edited on its own: a language and a level per row, the same rows as the public
 * profile's. A row still on "Pick one" stays on screen and is not written.
 */
export const LanguagesAttributeEditor: React.FC<{ value: unknown; onChange: (records: unknown) => void }> = ({
  value,
  onChange,
}) => {
  const [rows, setRows] = React.useState<LanguageRow[]>(() => rowsOf(value));
  const emitted = React.useRef(JSON.stringify(recordsOf(rows)));

  // A value set from outside — Cancel, a reload — replaces the rows; the rows' own echo does not.
  React.useEffect(() => {
    const incoming = JSON.stringify(languagesOfRecords(value));
    if (incoming !== emitted.current) {
      emitted.current = incoming;
      setRows(rowsOf(value));
    }
  }, [value]);

  return (
    <LanguagesEditor
      value={rows}
      onChange={(next) => {
        setRows(next);
        const records = recordsOf(next);
        emitted.current = JSON.stringify(records);
        onChange(records);
      }}
    />
  );
};
