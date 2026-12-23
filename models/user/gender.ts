import type { useTranslations } from "next-intl";

type CommonT = ReturnType<typeof useTranslations<"common">>;

/** `sys:gender` — sensitive, HR-only by default. Not stated is `null`, never a code of its own. */
export const GENDERS = ["WOMAN", "MAN", "NON_BINARY", "UNDISCLOSED", "OTHER"] as const;
export type Gender = (typeof GENDERS)[number];

export const GENDER_KEYS = {
  WOMAN: "gender.woman",
  MAN: "gender.man",
  NON_BINARY: "gender.nonBinary",
  UNDISCLOSED: "gender.undisclosed",
  OTHER: "gender.other",
} as const satisfies Record<Gender, string>;

export const isGender = (value: string | null | undefined): value is Gender =>
  !!value && (GENDERS as readonly string[]).includes(value);

/** The reader's word for a code, from `t = useTranslations("common")`; an unknown code as it came. */
export const formatGender = (t: CommonT, value: string): string =>
  isGender(value) ? t(GENDER_KEYS[value]) : value;
