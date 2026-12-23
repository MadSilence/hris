import type { useTranslations } from "next-intl";

type CommonT = ReturnType<typeof useTranslations<"common">>;

/** `sys:pronouns` — how to refer to a person: a code, whose words are the catalogue's. Not set is `null`. */
export const PRONOUNS = ["SHE", "HE", "THEY", "UNDISCLOSED", "OTHER"] as const;
export type Pronouns = (typeof PRONOUNS)[number];

export const PRONOUN_KEYS = {
  SHE: "pronouns.she",
  HE: "pronouns.he",
  THEY: "pronouns.they",
  UNDISCLOSED: "pronouns.undisclosed",
  OTHER: "pronouns.other",
} as const satisfies Record<Pronouns, string>;

export const isPronouns = (value: string | null | undefined): value is Pronouns =>
  !!value && (PRONOUNS as readonly string[]).includes(value);

/** The reader's words for a code ("she/her"), from `t = useTranslations("common")`; an unknown code as it came. */
export const formatPronouns = (t: CommonT, value: string): string =>
  isPronouns(value) ? t(PRONOUN_KEYS[value]) : value;

/** The words that follow a name; none for an answer that names no pronoun — "Kate Wilson Other" would read as a name. */
export const pronounsBesideName = (t: CommonT, value: string | null | undefined): string =>
  value === "SHE" || value === "HE" || value === "THEY" ? formatPronouns(t, value) : "";

/**
 * The value an ICU `{pronoun, select, she {…} he {…} other {…}}` takes for a person: `she`, `he`, or `other` —
 * "they" for every other answer and for none ("They'll" when unset).
 */
export const pronounSelect = (value: string | null | undefined): "she" | "he" | "other" =>
  value === "SHE" ? "she" : value === "HE" ? "he" : "other";
