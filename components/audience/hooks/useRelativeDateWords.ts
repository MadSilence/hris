import { useTranslations } from "next-intl";

const ANCHORS = [
  "TODAY",
  "START_OF_THIS_MONTH",
  "START_OF_THIS_QUARTER",
  "START_OF_THIS_YEAR",
  "START_OF_LAST_MONTH",
  "START_OF_LAST_QUARTER",
  "START_OF_LAST_YEAR",
  "END_OF_LAST_MONTH",
  "END_OF_LAST_QUARTER",
  "END_OF_LAST_YEAR",
  "SAME_DATE_LAST_MONTH",
  "SAME_DATE_LAST_QUARTER",
  "SAME_DATE_LAST_YEAR",
] as const;

const RELATIVE = /^([A-Z_]+)(?:([+-])P(\d+)([DWMY]))?$/;

/**
 * A condition's date can be written against the day it is read on — `TODAY+P30D` — and keeps meaning that. Gives its
 * words, or null for a plain date.
 */
export const useRelativeDateWords = (): ((value: string | null | undefined) => string | null) => {
  const t = useTranslations("access.audience.relativeDate");
  return (value) => {
    const [, name, sign, count, unit] = RELATIVE.exec(value ?? "") ?? [];
    const anchor = ANCHORS.find((one) => one === name);
    if (!anchor) return null;
    if (!sign) return t(`anchor.${anchor}`);
    const length = t("length", { count: Number(count), unit });
    const direction = sign === "+" ? "after" : "before";
    if (anchor === "TODAY") return t(`today.${direction}`, { length });
    return t(`other.${direction}`, { length, anchor: t(`anchor.${anchor}`) });
  };
};
