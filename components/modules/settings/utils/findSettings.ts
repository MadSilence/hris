import type { IconSvgElement } from "@/components/desact/icon";

/** One thing the Settings search can find: a page, or something set on it. */
export type SettingsFind = {
  label: string;
  href: string;
  icon: IconSvgElement;
  /** Where it is, as the reader sees it: "Company › Company". */
  place: string;
  /** Other words it is found by. */
  words?: string[];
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

/** What the term finds: labels that begin with it, labels that hold it, then what is found by another word only. */
export const findSettings = (all: SettingsFind[], term: string): SettingsFind[] => {
  const rank = ({ label, words = [] }: SettingsFind): number => {
    const at = matchAt(label, term);
    if (at >= 0) return at === 0 ? 0 : 1;
    return words.some((word) => matchAt(word, term) >= 0) ? 2 : -1;
  };
  return all
    .map((find) => ({ find, rank: rank(find) }))
    .filter((found) => found.rank >= 0)
    .sort((a, b) => a.rank - b.rank)
    .map(({ find }) => find);
};
