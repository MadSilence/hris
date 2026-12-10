import { HELP_ARTICLES } from "./generated";
import type { HelpArticle, HelpIndexEntry } from "./types";

export type { HelpArticle, HelpAudience, HelpIndexEntry } from "./types";

const bySlug = (a: { slug: string }, b: { slug: string }) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0);

const withoutBody = ({ body: _body, ...entry }: HelpArticle): HelpIndexEntry => entry;

/** Sorted by slug, so the prompt built from it stays byte-for-byte the same and its cache keeps hitting. */
const INDEX: readonly HelpIndexEntry[] = [...HELP_ARTICLES].sort(bySlug).map(withoutBody);

export const helpIndex = (): readonly HelpIndexEntry[] => INDEX;

export const helpArticle = (slug: string): HelpArticle | undefined => HELP_ARTICLES.find((a) => a.slug === slug);

/** The help index as the assistant's cached prompt carries it: one line per article. */
export const formatHelpIndexForPrompt = (): string =>
  INDEX.map((a) => `${a.slug} — ${a.title}: ${a.summary}`).join("\n");

const words = (text: string): string[] => text.toLowerCase().match(/[a-z0-9]+/g) ?? [];

const scoreOf = (entry: HelpIndexEntry, terms: readonly string[], phrase: string): number => {
  const title = words(entry.title);
  const summary = words(entry.summary);
  const headings = entry.headings.flatMap(words);
  const keywords = entry.keywords.flatMap(words);
  let score = entry.title.toLowerCase().includes(phrase) ? 6 : 0;
  for (const term of terms) {
    // A prefix counts for less than a whole word, so "approv" still finds "approve" without outranking it.
    const hit = (list: readonly string[], whole: number, prefix: number) =>
      list.includes(term) ? whole : term.length >= 3 && list.some((w) => w.startsWith(term)) ? prefix : 0;
    score +=
      hit(title, 5, 3) +
      // A whole keyword outranks one word of a longer one: "vacation" is not "vacation cover".
      (entry.keywords.includes(term) ? 5 : hit(keywords, 4, 2)) +
      hit(headings, 2, 1) +
      hit(summary, 1, 1) +
      (entry.slug === term ? 5 : 0);
  }
  return score;
};

/** The best matches for a phrasing, deterministic and offline: no ranking model, no network. */
export const searchHelp = (query: string, limit = 5): HelpIndexEntry[] => {
  const terms = [...new Set(words(query).filter((w) => w.length >= 2))];
  if (terms.length === 0 || limit <= 0) return [];
  const phrase = query.trim().toLowerCase();
  return INDEX.map((entry) => ({ entry, score: scoreOf(entry, terms, phrase) }))
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score || bySlug(a.entry, b.entry))
    .slice(0, limit)
    .map((s) => s.entry);
};

const segments = (path: string): string[] =>
  path
    .split(/[?#]/)[0]
    .split("/")
    .filter((s) => s !== "");

/** How many `*` a route needed to match the path, or `null` when it does not match. */
const wildcardsToMatch = (route: string, path: readonly string[]): number | null => {
  const pattern = segments(route);
  if (pattern.length !== path.length) return null;
  let wildcards = 0;
  for (let i = 0; i < pattern.length; i++) {
    if (pattern[i] === "*") wildcards++;
    else if (pattern[i] !== path[i]) return null;
  }
  return wildcards;
};

/** The articles offered as help for a page, the most specific match first. */
export const helpForRoute = (path: string): HelpIndexEntry[] => {
  const target = segments(path);
  return INDEX.flatMap((entry) => {
    const matches = entry.routes.map((r) => wildcardsToMatch(r, target)).filter((w): w is number => w !== null);
    return matches.length ? [{ entry, wildcards: Math.min(...matches) }] : [];
  })
    .sort((a, b) => a.wildcards - b.wildcards || bySlug(a.entry, b.entry))
    .map((m) => m.entry);
};
