import type { useTranslations } from "next-intl";

type CommonT = ReturnType<typeof useTranslations<"common">>;

/**
 * `sys:pronouns` — how to refer to a person: one of three codes, whose words are the catalogue's, or the person's own
 * words, shown as written. Not set is `null`. A sentence about a person reads as "they" does when the pronouns are not
 * set or are their own words — a select cannot conjugate them.
 */
export const PRONOUNS = ["SHE", "HE", "THEY"] as const;
export type Pronouns = (typeof PRONOUNS)[number];

/** The longest pronouns a person may write themselves; the backend refuses more. */
export const PRONOUNS_OWN_MAX = 40;

export const PRONOUN_KEYS = {
  SHE: "pronouns.she",
  HE: "pronouns.he",
  THEY: "pronouns.they",
} as const satisfies Record<Pronouns, string>;

export const isPronouns = (value: string | null | undefined): value is Pronouns =>
  !!value && (PRONOUNS as readonly string[]).includes(value);

/** The reader's words for a code ("she/her"), from `t = useTranslations("common")`; a person's own words as written. */
export const formatPronouns = (t: CommonT, value: string): string =>
  isPronouns(value) ? t(PRONOUN_KEYS[value]) : value;

/**
 * The value an ICU `{pronoun, select, she {…} he {…} other {…}}` takes for a person: `she`, `he`, or `other` —
 * "they" and not set alike ("They'll" when unset).
 */
export const pronounSelect = (value: string | null | undefined): "she" | "he" | "other" =>
  value === "SHE" ? "she" : value === "HE" ? "he" : "other";
