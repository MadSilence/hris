import type { useTranslations } from "next-intl";

type CommonT = ReturnType<typeof useTranslations<"common">>;

/**
 * `sys:pronouns` — how to refer to a person (DECISIONS.md P6, 2026-12-03). The backend stores a code
 * (`Pronouns`, `FieldRegistry.PRONOUN_OPTIONS`); the words are the catalogue's. Not set is `null`, never a fourth
 * code, and a sentence about a person whose pronouns are not set reads as "they" does.
 */
export const PRONOUNS = ["SHE", "HE", "THEY"] as const;
export type Pronouns = (typeof PRONOUNS)[number];

export const PRONOUN_KEYS = {
  SHE: "pronouns.she",
  HE: "pronouns.he",
  THEY: "pronouns.they",
} as const satisfies Record<Pronouns, string>;

export const isPronouns = (value: string | null | undefined): value is Pronouns =>
  !!value && (PRONOUNS as readonly string[]).includes(value);

/** The reader's words for a code ("she/her", "она"), from `t = useTranslations("common")`; an unknown code as it is. */
export const formatPronouns = (t: CommonT, value: string): string =>
  isPronouns(value) ? t(PRONOUN_KEYS[value]) : value;

/**
 * The value an ICU `{pronoun, select, she {…} he {…} other {…}}` takes for a person: `she`, `he`, or `other` —
 * "they" and not set alike (P6: "They'll" when unset).
 */
export const pronounSelect = (value: string | null | undefined): "she" | "he" | "other" =>
  value === "SHE" ? "she" : value === "HE" ? "he" : "other";
