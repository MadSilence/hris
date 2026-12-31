import { createTranslator } from "next-intl";

import { catalogueFor } from "@/i18n/catalogue";
import { say, type Wording, type Words } from "@/models/proposals/proposalWords";
import type { ProposalPreview } from "./dto";

let english: Wording | null = null;

/**
 * The card in English, for whoever reads it as text rather than as a card: the chat model, and the outside client's
 * door, whose own model words it to its person. Dates stay ISO there: a model reads them without guessing the order.
 */
const wording = (): Wording => {
  if (english) return english;
  const t = createTranslator({ locale: "en", messages: catalogueFor("en"), namespace: "assistant.proposal" });
  english = {
    t: (key, values) => (t as unknown as (k: string, v: Record<string, string | number>) => string)(key, values),
    date: (iso) => iso,
    range: (start, end) => `${start} – ${end}`,
    role: createTranslator({ locale: "en", messages: catalogueFor("en"), namespace: "roles" }) as unknown as (key: string) => string,
  };
  return english;
};

export const inEnglish = (words: Words | null | undefined): string => say(words, wording());

export type ProposalSummary = {
  title: string;
  people?: number;
  changes: { name: string; from: string; to: string }[];
  from?: string;
  warnings: string[];
  notes?: string[];
};

export const summaryInEnglish = (preview: ProposalPreview): ProposalSummary => ({
  title: inEnglish(preview.title),
  ...(preview.people === undefined ? {} : { people: preview.people }),
  changes: preview.changes.map((c) => ({ name: inEnglish(c.name), from: inEnglish(c.from), to: inEnglish(c.to) })),
  ...(preview.from ? { from: inEnglish(preview.from) } : {}),
  warnings: (preview.warnings ?? []).map(inEnglish),
  ...(preview.notes?.length ? { notes: preview.notes.map((note) => inEnglish(note.text)) } : {}),
});
