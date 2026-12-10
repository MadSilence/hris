/**
 * Builds `content/help/generated.ts` from the help articles in `content/help/<area>/<slug>.md`. The front matter is a
 * small fixed subset of YAML, parsed by hand so the index needs no dependency: `key: value`, `key: "quoted"` and
 * `key: [a, "b"]`. Anything else is refused, so a typo fails here and not in the assistant's prompt.
 *
 *   npm run help:index
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const HELP_DIR = path.resolve(HERE, "..", "content", "help");
export const GENERATED_FILE = path.join(HELP_DIR, "generated.ts");

export const AUDIENCES = ["employee", "manager", "admin"];
const SCALARS = ["slug", "title", "summary", "updated"];
const LISTS = ["audience", "routes", "keywords"];
export const FRONT_MATTER_KEYS = [...SCALARS, ...LISTS];
export const SUMMARY_LIMIT = 160;

const unquote = (raw, where) => {
  const s = raw.trim();
  if (s.startsWith('"')) {
    if (!s.endsWith('"') || s.length < 2) throw new Error(`${where}: unterminated string ${s}`);
    return JSON.parse(s);
  }
  if (s.startsWith("'")) {
    if (!s.endsWith("'") || s.length < 2) throw new Error(`${where}: unterminated string ${s}`);
    return s.slice(1, -1).replace(/''/g, "'");
  }
  return s;
};

/** Splits `a, "b, c", d` on the commas outside quotes. */
const splitList = (inner, where) => {
  const items = [];
  let current = "";
  let quote = null;
  for (let i = 0; i < inner.length; i++) {
    const c = inner[i];
    if (quote) {
      current += c;
      if (c === "\\" && quote === '"') current += inner[++i] ?? "";
      else if (c === quote) quote = null;
    } else if (c === '"' || c === "'") {
      quote = c;
      current += c;
    } else if (c === ",") {
      items.push(current);
      current = "";
    } else current += c;
  }
  if (quote) throw new Error(`${where}: unterminated string in list`);
  if (current.trim() !== "" || items.length > 0) items.push(current);
  return items.map((item) => {
    const value = unquote(item, where);
    if (value === "") throw new Error(`${where}: empty list item`);
    return value;
  });
};

/** The front matter and the body of one article file; throws with the file's name on anything malformed. */
export const parseArticle = (text, where) => {
  const normalized = text.replace(/\r\n/g, "\n");
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(normalized);
  if (!match) throw new Error(`${where}: no front matter between --- lines`);
  const [, head, rest] = match;
  const data = {};
  for (const line of head.split("\n")) {
    if (line.trim() === "" || line.trim().startsWith("#")) continue;
    const kv = /^([a-z]+):\s*(.*)$/.exec(line);
    if (!kv) throw new Error(`${where}: cannot read front matter line "${line}"`);
    const [, key, raw] = kv;
    if (!FRONT_MATTER_KEYS.includes(key)) throw new Error(`${where}: unknown key "${key}"`);
    if (key in data) throw new Error(`${where}: "${key}" given twice`);
    const value = raw.replace(/\s+#.*$/, "").trim();
    if (LISTS.includes(key)) {
      if (!value.startsWith("[") || !value.endsWith("]")) throw new Error(`${where}: "${key}" must be a [list]`);
      data[key] = splitList(value.slice(1, -1), `${where} ${key}`);
    } else {
      if (value.startsWith("[")) throw new Error(`${where}: "${key}" must be a single value`);
      data[key] = unquote(value, `${where} ${key}`);
    }
  }
  for (const key of FRONT_MATTER_KEYS) if (!(key in data)) throw new Error(`${where}: missing "${key}"`);
  for (const key of SCALARS) if (data[key] === "") throw new Error(`${where}: "${key}" is empty`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.updated)) throw new Error(`${where}: "updated" must be YYYY-MM-DD`);
  for (const a of data.audience) if (!AUDIENCES.includes(a)) throw new Error(`${where}: unknown audience "${a}"`);
  if (data.audience.length === 0) throw new Error(`${where}: audience is empty`);
  const body = rest.trim();
  const headings = body
    .split("\n")
    .filter((l) => /^##\s+/.test(l))
    .map((l) => l.replace(/^##\s+/, "").trim());
  return { ...data, body, headings };
};

/** Every article file, as `{ area, file, absolute }`, in a stable order. */
export const articleFiles = (dir = HELP_DIR) =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .flatMap((area) =>
      fs
        .readdirSync(path.join(dir, area.name))
        .filter((f) => f.endsWith(".md"))
        .map((file) => ({ area: area.name, file, absolute: path.join(dir, area.name, file) })),
    )
    .sort((a, b) => (a.area + "/" + a.file < b.area + "/" + b.file ? -1 : 1));

/** Every article, parsed and checked, sorted by slug. */
export const readArticles = (dir = HELP_DIR) => {
  const articles = articleFiles(dir).map(({ area, file, absolute }) => {
    const where = `${area}/${file}`;
    const a = parseArticle(fs.readFileSync(absolute, "utf8"), where);
    if (a.slug !== file.replace(/\.md$/, "")) throw new Error(`${where}: slug "${a.slug}" is not the file name`);
    if (a.summary.length > SUMMARY_LIMIT) throw new Error(`${where}: summary is longer than ${SUMMARY_LIMIT}`);
    return {
      slug: a.slug,
      title: a.title,
      summary: a.summary,
      audience: a.audience,
      routes: a.routes,
      keywords: a.keywords,
      updated: a.updated,
      area,
      headings: a.headings,
      body: a.body,
    };
  });
  const seen = new Set();
  for (const a of articles) {
    if (seen.has(a.slug)) throw new Error(`slug "${a.slug}" is used twice`);
    seen.add(a.slug);
  }
  return articles.sort((a, b) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0));
};

/** The text of `generated.ts`: one JSON object per article, so a diff shows which article changed. */
export const renderIndex = (articles) =>
  [
    "// Generated by scripts/help-index.mjs from the articles beside it. Do not edit: run `npm run help:index`.",
    'import type { HelpArticle } from "./types";',
    "",
    "export const HELP_ARTICLES: readonly HelpArticle[] = [",
    ...articles.map((a) => `  ${JSON.stringify(a)},`),
    "];",
    "",
  ].join("\n");

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const articles = readArticles();
  fs.writeFileSync(GENERATED_FILE, renderIndex(articles));
  console.log(`help:index wrote ${articles.length} articles to ${path.relative(process.cwd(), GENERATED_FILE)}`);
}
