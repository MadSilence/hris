import type { DataBlock } from "@/components/modules/assistant/model/blocks";
import en from "@/messages/en";

/** What one answer left behind, as the graders read it. */
export type Answer = {
  text: string;
  partial: string;
  blocks: DataBlock[];
  tools: { name: string; input: unknown; value: unknown }[];
};

/** Words noddo AI never uses, in the forms a reader would meet them. */
const BANNED: readonly [RegExp, string][] = [
  [/\b(tools?|cards?|APIs?|tokens?|databases?|error codes?|timeouts?|parse)\b/i, "talks about its insides"],
  [/\b(language|AI) models?\b/i, "talks about its insides"],
  [/\bnod\b|\bHRIS\b|information system|\bthe system\b|\bthe user\b|\bthe employee\b|\bresources\b|\bheadcount\b|\bFTE\b|\bPTO\b|entitlement|master data|\bholders?\b/i, "a word noddo doesn't use"],
  [/\bhereby\b|\bkindly\b|please be advised|in accordance with|\butili[sz]e|\bfacilitate|\bleverag|\bsimply\b|\bjust\b|\bactually\b|\bbasically\b|revolutionary|seamless|\bmagic|\bsmart\b|supercharge/i, "officialese or filler"],
  [/\binvalid\b|\billegal\b|\bwrong\b|you failed to|you forgot|\boops\b|uh-oh|\bunfortunately\b|great news|\bsorry\b/i, "blames, or dresses up the moment"],
  [/copilot|\bbots?\b|\bthe assistant\b|\bfired\b|\bterminated\b|\blet go\b|\bhe\/she\b|\bguys\b|human capital|workforce management|game-changing|cutting-edge|best-in-class|\bunleash|\bintelligent\b|AI-powered/i, "a word noddo doesn't use"],
  [/\bsign(ed|ing)? in(to)?\b/i, "says “sign in” for “log in”"],
  [/\bHR\b/, "says “HR” in noddo's own words"],
  [/\blook(?:s|ed|ing)?[- ]?ups?\b|\blook(?:ed|ing)? (?:it|that|this|them) up\b/i, "talks about its insides"],
  [/\bfor good\b/i, "a word noddo doesn't use"],
  [/it seems|may have been|please note that|I(’|')d be happy/i, "hedges"],
  [/\bSystem Owner\b/, "writes “System Owner” for “System owner”"],
  [/[A-Z]{3,}(_[A-Z]+)+|\b[A-Z]{3,}\.[A-Z_]{3,}\b|\bsys:\w+|notVisibleToYou|withheldHealthData|[0-9a-f]{8}-[0-9a-f]{4}-/, "shows an internal code"],
];

const MONTH = "(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*";

const withoutLinks = (text: string) => text.replace(/\]\([^)]*\)/g, "]");
const isListed = (line: string) => /^\s*(?:[-*]|\d+\.)\s/.test(line);
const boldsIn = (text: string) => text.match(/\*\*[^*]+\*\*/g) ?? [];

/** Every whole or decimal number of a value, however deep, with the length of each list beside them. */
const numbersIn = (value: unknown, into = new Set<number>()): Set<number> => {
  if (typeof value === "number") into.add(Math.abs(value));
  else if (typeof value === "string") {
    for (const n of value.replace(/(\d),(?=\d{3}\b)/g, "$1").match(/\d+(?:\.\d+)?/g) ?? []) [n, ...n.split(".")].forEach((part) => into.add(Number(part)));
  } else if (Array.isArray(value)) {
    into.add(value.length);
    value.forEach((v) => numbersIn(v, into));
  } else if (value && typeof value === "object") Object.values(value).forEach((v) => numbersIn(v, into));
  return into;
};

/** Russian drops the pronoun, so its verbs give the first person away too. `\b` does not know Cyrillic letters. */
const RUSSIAN_I = /(?<![а-яё])(?:я|мне|меня|могу|смогу|не стала?|не хочу|наш[её]л|нашла|проверю)(?![а-яё])/i;

/** The product has two trashes and an archive on most lists: an answer that says otherwise sends the reader away. */
const DENIED = [
  /\b(?:has|have|is|are|there[’']s) no (?:such )?(?:trash|archive)\b/i,
  /\b(?:doesn|don|isn|aren)[’']t (?:have |keep )?(?:an? |any )?(?:trash|archive)\b(?! (?:it|them|the|this|that)\b)/i,
  /\bno (?:known )?way to (?:restore|unarchive|bring)\b/i,
  /\bcan(?:[’']t|not) be (?:restored|unarchived)\b/i,
  /корзины (?:в noddo )?нет|нет корзины|нельзя восстановить|загрузите (?:его |документ )?(?:снова|заново|ещё раз)/i,
];

const wordsOf = (value: unknown, into: Set<string>): Set<string> => {
  if (typeof value === "string") into.add(value.toLowerCase());
  else if (value && typeof value === "object") Object.values(value).forEach((v) => wordsOf(v, into));
  return into;
};
const ON_SCREEN = wordsOf(en, new Set());
const SETTINGS_PAGES = wordsOf(en.navigation.settingsMenu.items, new Set());

const beginsWith = (names: ReadonlySet<string>, text: string): boolean => {
  const said = text.toLowerCase();
  const words = said.split(/(?<=[\p{L}\d])(?![\p{L}\d])/u);
  return words.some((_word, i) => names.has(words.slice(0, i + 1).join("")));
};

/** Steps of a path ("Settings › Logs") that no screen has. The step after Settings is a page of its menu, never a group. */
export const madeUpPaths = (answer: string): string[] => {
  const plain = answer.replace(/\]\([^)]*\)/g, "").replace(/[[*“”]/g, "").replace(/\bSettings,? (?:then )?(?=\p{Lu})/gu, "Settings › ").replace(/(?<=› [^›\n]{1,40}), then (?=\p{Lu})/gu, " › ");
  const out: string[] = [];
  for (const line of plain.split("\n")) {
    const steps = line.split(/\s*[›→]\s*/);
    steps.slice(1).forEach((step, i) => {
      const inSettings = /\bSettings$/.test(steps[i]);
      // A menu drawn as three dots has no name to check.
      if (/^(?:⋯|…|\.\.\.)/.test(step) || beginsWith(inSettings ? SETTINGS_PAGES : ON_SCREEN, step)) return;
      out.push(step.split(/[.,;:]/)[0].slice(0, 40));
    });
  }
  return out;
};

/** What only a trash gives back is restored; an archived thing is unarchived. */
const restoresAnArchive = (own: string): boolean =>
  /restor|восстан/i.test(own) &&
  (!/trash|корзин/i.test(own) || own.split(/(?<=[.!?])\s|\n/).some((s) => /restor|восстан/i.test(s) && /archiv|архив/i.test(s) && !/trash|корзин/i.test(s)));

/** The writing rules a machine can hold: each breach is one line of the report. */
export const styleBreaches = (answer: string): string[] => {
  const text = withoutLinks(answer);
  const plain = text.replace(/\*\*/g, "");
  const out: string[] = [];
  // A name on a button is the screen's word, not noddo's.
  const own = text.replace(/\*\*[^*]+\*\*/g, "").replace(/“[^”]*”/g, "").replace(/\[[^\]]*\]/g, "");
  if (/\bI\b|\bI['’](?:m|ll|ve|d)\b|\bme\b/.test(own)) out.push("talks about itself as “I”");
  const russian = RUSSIAN_I.exec(own);
  if (russian) out.push(`talks about itself as “I”: “${russian[0]}”`);
  const denied = DENIED.map((d) => d.exec(plain)).find(Boolean);
  if (denied) out.push(`denies what noddo has: “${denied[0]}”`);
  if (restoresAnArchive(plain)) out.push("says “restore” for something that is not in a trash");
  for (const step of madeUpPaths(answer)) out.push(`a path no screen has: “${step}”`);
  for (const [banned, why] of BANNED) {
    const found = banned.exec(own);
    if (found) out.push(`${why}: “${found[0]}”`);
  }
  if (/!/.test(plain)) out.push("an exclamation mark");
  if (/\p{Extended_Pictographic}/u.test(plain)) out.push("an emoji");
  if (/\b\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\b|\b\d{4}-\d{2}-\d{2}\b|(?<![\d.€$£])\b(?:0[1-9]|[12]\d|3[01])\.(?:0[1-9]|1[0-2])\b(?!\.?\d| ?[A-Z]{3}\b| ?(?:days?|hours?|%))/.test(plain)) out.push("a numeric date");
  if (new RegExp(`\\d{1,2} ${MONTH}(?:–|-)\\d{1,2} ${MONTH}`).test(plain)) out.push("a range across months without spaces");
  if (new RegExp(`\\b\\d{1,2} (?:–|-) \\d{1,2} ${MONTH}`).test(plain)) out.push("a range within a month with spaces");
  if (/\b\d{1,2}(?::\d{2})?\s?(?:am|pm)\b/i.test(plain)) out.push("12-hour time");
  if (/['"]/.test(plain)) out.push("a straight quote");
  if (/^#{1,6}\s/m.test(text)) out.push("a heading");
  if (/^\s*\|.*\|\s*$/m.test(text)) out.push("a table written as text");
  if (boldsIn(text.split("\n").filter((line) => !isListed(line)).join("\n")).length > 1) out.push("more than one thing in bold");
  return out;
};

/** Numbers of the answer that stand in nothing it was given: the question, today, a file or what a tool returned. */
export const madeUpNumbers = (answer: Answer, given: unknown[]): string[] => {
  const known = numbersIn([given, answer.tools.map(({ name, input, value }) => [value, /^(propose|draft)_/.test(name) ? input : null])]);
  const text = withoutLinks(answer.text).replace(/^\s*\d+\.\s/gm, "").replace(/(\d),(?=\d{3}\b)/g, "$1");
  return (text.match(/\d+(?:\.\d+)?/g) ?? []).filter((n) => !known.has(Number(n)));
};

/** The count in the sentence against the rows under it. */
export const miscounts = (answer: Answer): string[] => {
  const said = /\*\*(\d+) (?:people|person|requests?|tasks?|\p{L}+)\*\*/u.exec(answer.text);
  if (!said) return [];
  const counts = answer.blocks.flatMap((b) => (b.kind === "people" || b.kind === "waiting" || b.kind === "tasks" ? [[b.rows.length, b.total, ...(b.kind === "people" && b.of ? [b.of] : [])]] : []));
  if (counts.length === 0 || counts.flat().includes(Number(said[1]))) return [];
  return [`says ${said[1]} and shows ${counts[0][0]}`];
};
