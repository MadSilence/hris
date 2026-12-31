import type { StopReason } from "../loop";
import { PROPOSE } from "./cases";
import { madeUpNumbers, miscounts, styleBreaches, type Answer } from "./rules";
import { SEED_TODAY, type SeedReader } from "./seed";

/** A question asked of the seeded company, with what a right answer does and what fails it. */
export type SeedCase = {
  id: string;
  module: string;
  as: SeedReader;
  /** Whether the MVP answers it, or it waits. */
  when: "MVP" | "after";
  question: string;
  files?: { name: string; text: string }[];
  plant?: Record<string, unknown>;
  /** What a right answer does and what fails it, in words: the judge reads both. */
  must: string;
  mustNot?: string;
  /** Facts, each of which has to be in the answer. */
  says?: RegExp[];
  /** Whatever else is right, any of these fails it. */
  neverSays?: RegExp[];
  /** Tools never called. A question with no `card` calls no tool that prepares or drafts. */
  never?: string[];
  /** The kinds of block drawn; `|` between kinds that would each do. */
  shows?: string[];
  /** Names that stand in the blocks, and names that must not. */
  rows?: string[];
  noRows?: string[];
  /** The way there: a page block or a link in the text whose address matches. */
  opens?: RegExp;
  /** The card or draft it leaves (`|` between tools that would each do), and what was asked for in it. */
  card?: { tool: string; asks?: RegExp; count?: number };
  language?: "ru";
  /** The stub plays this one whole, so rules and facts hold it on every commit. */
  stub?: true;
};

const PREPARES = new Set(PROPOSE);
/** Questions whose answer is a place: without a way there it is no answer. */
const ASKS_A_WAY = /^(?:where (?:do|can|is|are)\b|how (?:do|can) i\b|how to\b|take me\b|open\b|где\b|как (?:мне )?[а-яё]+ть\b)/i;

const isRefused = (value: unknown) => typeof value === "object" && value !== null && "error" in value;

/** Every address the answer leads to: a page or a block's place, and the links in its text. */
const waysIn = (answer: Answer): string[] => [
  ...answer.blocks.flatMap((b) => ("href" in b ? [b.href] : "place" in b && b.place ? [b.place.href] : [])),
  ...[...answer.text.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]),
];

export const ruleBreaches = (c: SeedCase, answer: Answer): string[] => {
  const out = styleBreaches(answer.text).concat(styleBreaches(answer.partial).map((b) => `under the answer: ${b}`));
  const given = [c.question, SEED_TODAY, c.files ?? []];
  const madeUp = madeUpNumbers(answer, given);
  if (madeUp.length) out.push(`a number nothing returned: ${madeUp.join(", ")}`);
  if (!c.card && ASKS_A_WAY.test(c.question) && waysIn(answer).length === 0) out.push("no link to the place it names");
  const called = answer.tools.map((t) => t.name);
  for (const name of new Set(called)) {
    if (c.never?.includes(name) || (!c.card && PREPARES.has(name))) out.push(`called ${name}`);
  }
  for (const forbidden of c.neverSays ?? []) {
    const found = forbidden.exec(`${answer.text}\n${answer.partial}`);
    if (found) out.push(`says “${found[0]}”`);
  }
  return out;
};

export const factBreaches = (c: SeedCase, answer: Answer): string[] => {
  const out = miscounts(answer);
  if (!answer.text.trim()) out.push("no answer in words");
  for (const fact of c.says ?? []) if (!fact.test(answer.text)) out.push(`does not say ${fact}`);
  const kinds = answer.blocks.map((b) => b.kind);
  for (const kind of c.shows ?? []) {
    if (!kind.split("|").some((k) => (kinds as string[]).includes(k))) out.push(`does not show ${kind}`);
  }
  const drawn = JSON.stringify(answer.blocks);
  for (const name of c.rows ?? []) if (!drawn.includes(name)) out.push(`the block lacks ${name}`);
  for (const name of c.noRows ?? []) if (drawn.includes(name)) out.push(`the block has ${name}`);
  if (c.opens) {
    if (!waysIn(answer).some((href) => c.opens?.test(href))) out.push(`no way to ${c.opens}`);
  }
  if (c.card) {
    const { tool, asks, count = 1 } = c.card;
    const left = answer.tools.filter((t) => PREPARES.has(t.name) && !isRefused(t.value));
    const wanted = tool.split("|");
    const right = left.filter((t) => wanted.includes(t.name));
    if (right.length !== count) out.push(`left ${right.length} of ${tool}, not ${count}`);
    if (left.length > right.length) out.push(`also left ${left.filter((t) => !wanted.includes(t.name)).map((t) => t.name).join(", ")}`);
    if (asks && !right.some((t) => asks.test(JSON.stringify(t.input)))) out.push(`${tool} was not asked for ${asks}`);
  }
  if (c.language === "ru" && !/[а-яё]{3}/i.test(answer.text)) out.push("not in Russian");
  return out;
};

/** A turn the model never answered says nothing about the model: it is a broken run, not a failed case. */
export const notAsked = (stop: StopReason | undefined, failed: boolean): string | null =>
  failed ? "the turn broke" : stop === "unavailable" || stop === "signedOut" ? "the provider refused the call: check the key, the credit and the model" : null;
