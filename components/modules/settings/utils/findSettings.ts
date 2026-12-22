import type { IconSvgElement } from "@/components/desact/icon";

/** One thing the Settings search can find: a page, or something set on it. */
export type SettingsFind = {
  label: string;
  href: string;
  icon: IconSvgElement;
  /** Where it is, as the reader sees it: "Company › Company". */
  place: string;
};

/** Where the term starts a word of the label, or -1: "work" finds "Working days", not "Network". */
export const matchAt = (label: string, term: string): number => {
  const needle = term.trim().toLowerCase();
  if (!needle) return -1;
  const text = label.toLowerCase();
  for (let at = text.indexOf(needle); at >= 0; at = text.indexOf(needle, at + 1)) {
    if (at === 0 || !/[\p{L}\p{N}]/u.test(text[at - 1])) return at;
  }
  return -1;
};

/** What the term finds, labels that begin with it first. Equal ones keep the menu's order. */
export const findSettings = (all: SettingsFind[], term: string): SettingsFind[] =>
  all
    .map((find) => ({ find, at: matchAt(find.label, term) }))
    .filter(({ at }) => at >= 0)
    .sort((a, b) => Number(a.at > 0) - Number(b.at > 0))
    .map(({ find }) => find);
