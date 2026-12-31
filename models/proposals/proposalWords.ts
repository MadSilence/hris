/**
 * A value in a card's sentence: data as it is, a date or a span the reader's language writes, or a word of the roles
 * page by its key, so a card and the page call a thing the same.
 */
export type WordValue = string | number | { date: string } | { dates: [string, string]; weekday?: true } | { role: string };

/** A sentence of a proposal card: its key under `assistant.proposal`, and the values it is worded with. */
export type Phrase = { key: string; values?: Record<string, WordValue> };

/**
 * What a card says in one place. A phrase is worded by the reader's catalogue; a plain string is data shown as it is —
 * a person's name, a field's label, a value the person typed — which no catalogue translates.
 */
export type Words = string | Phrase;

export type Wording = {
  t: (key: string, values: Record<string, string | number>) => string;
  date: (iso: string, weekday?: boolean) => string;
  range: (start: string, end: string, weekday?: boolean) => string;
  /** A key of the `roles` catalogue. */
  role: (key: string) => string;
};

export const isPhrase = (value: unknown): value is Phrase =>
  typeof value === "object" && value !== null && typeof (value as Phrase).key === "string";

/** Words of either shape, or nothing: a stored card is read back from JSON and from older chats. */
export const asWords = (value: unknown): Words | undefined =>
  typeof value === "string" ? value : isPhrase(value) ? value : undefined;

const valueOf = (value: WordValue, wording: Wording): string | number => {
  if (typeof value !== "object") return value;
  if ("date" in value) return wording.date(value.date);
  if ("role" in value) return wording.role(value.role);
  const [start, end] = value.dates;
  return start === end ? wording.date(start, value.weekday) : wording.range(start, end, value.weekday);
};

export const say = (words: Words | null | undefined, wording: Wording): string => {
  if (words == null) return "";
  if (typeof words === "string") return words;
  const values: Record<string, string | number> = {};
  for (const [name, value] of Object.entries(words.values ?? {})) values[name] = valueOf(value, wording);
  return wording.t(words.key, values);
};

/** Shorthand for a phrase in the kinds. */
export const phrase = (key: string, values?: Record<string, WordValue>): Phrase => (values ? { key, values } : { key });
