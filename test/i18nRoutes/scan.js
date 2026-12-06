/* eslint-disable @typescript-eslint/no-require-imports -- a plain Node script, as test/i18nLiterals/scan.js */
/**
 * Which message namespaces each part of the app can read (HARDENING_PLAN 5.6).
 *
 * Every page used to receive the whole catalogue of its language — about 490 KB of English in the HTML of each one. Now
 * the root layout hands the browser only what the shells read (ROOT), and each area of the app adds its own (AREAS).
 * The lists are not kept by hand: this walks the imports from every page, layout and loading file of an area and
 * collects every `useTranslations("…")`, `getTranslations("…")`, `useMessages().…` and `catalogueFor(…).…` it reaches.
 *
 *   node test/i18nRoutes/scan.js        writes i18n/routeNamespaces.ts
 *   test/i18nRoutes/i18nRoutes.test.ts  fails while that file is not what this computes
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "../..");
const APP = path.join(ROOT, "app");
const ENTRY = /^(page|layout|template|loading|error|not-found|default|global-error)\.(tsx|ts|jsx|js)$/;
const EXTENSIONS = ["", ".ts", ".tsx", ".js", ".jsx", "/index.ts", "/index.tsx", "/index.js"];

const isFile = (p) => {
  try {
    return fs.statSync(p).isFile();
  } catch {
    return false;
  }
};

const resolveImport = (from, spec) => {
  let base;
  if (spec.startsWith("@/")) base = path.join(ROOT, spec.slice(2));
  else if (spec.startsWith(".")) base = path.resolve(path.dirname(from), spec);
  else return null;
  for (const ext of EXTENSIONS) if (isFile(base + ext)) return base + ext;
  return null;
};

const IMPORTS = [
  /(?:^|[\s;])(?:import|export)\s+(?!type\b)[^'"`;]*?\sfrom\s*["']([^"']+)["']/g,
  /(?:^|[\s;])import\s*["']([^"']+)["']/g,
  /import\(\s*["']([^"']+)["']\s*\)/g,
  /require\(\s*["']([^"']+)["']\s*\)/g,
];
const NAMESPACES = [
  /(?:useTranslations|getTranslations)\(\s*["']([A-Za-z0-9_]+)/g,
  /useMessages\(\)\s*(?:as\s+[A-Za-z]+\s*)?\.\s*([A-Za-z0-9_]+)/g,
  /catalogueFor\([^)]*\)\s*\.\s*([A-Za-z0-9_]+)/g,
  /namespace:\s*["']([A-Za-z0-9_]+)/g,
];

const cache = new Map();
const scanFile = (file) => {
  if (cache.has(file)) return cache.get(file);
  const src = fs.readFileSync(file, "utf8");
  const deps = new Set();
  const namespaces = new Set();
  for (const re of IMPORTS) for (const m of src.matchAll(re)) {
    const dep = resolveImport(file, m[1]);
    if (dep && !/\.test\.[jt]sx?$/.test(dep)) deps.add(dep);
  }
  for (const re of NAMESPACES) for (const m of src.matchAll(re)) namespaces.add(m[1]);
  const out = { deps, namespaces };
  cache.set(file, out);
  return out;
};

/** Every namespace reachable from these files. */
const reach = (entries) => {
  const seen = new Set();
  const namespaces = new Set();
  const stack = [...entries];
  while (stack.length) {
    const file = stack.pop();
    if (seen.has(file)) continue;
    seen.add(file);
    const { deps, namespaces: own } = scanFile(file);
    own.forEach((n) => namespaces.add(n));
    deps.forEach((d) => stack.push(d));
  }
  return namespaces;
};

const entriesIn = (dir, deep) => {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isFile() && ENTRY.test(e.name)) out.push(p);
    else if (deep && e.isDirectory()) out.push(...entriesIn(p, true));
  }
  return out;
};

/** A route group, as `(name)`: its top-level folders are the areas; its own files are part of the shell. */
const isGroup = (name) => name.startsWith("(") && name.endsWith(")");

const KNOWN_NAMESPACES = fs.readdirSync(path.join(ROOT, "messages", "en"))
  .filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, ""));

function routeNamespaces() {
  // The shells: the root's files, every route group's own files, and the plain functions that read the browser's
  // catalogue (`lib/errors`, `lib/validationLocale` — rendered once, at the root, by LocaleBridge).
  const shellEntries = entriesIn(APP, false);
  const areas = {};
  for (const e of fs.readdirSync(APP, { withFileTypes: true })) {
    if (!e.isDirectory() || e.name === "api") continue;
    const dir = path.join(APP, e.name);
    if (isGroup(e.name)) {
      shellEntries.push(...entriesIn(dir, false));
      for (const a of fs.readdirSync(dir, { withFileTypes: true })) {
        if (!a.isDirectory()) continue;
        const entries = entriesIn(path.join(dir, a.name), true);
        if (entries.length) areas[`${e.name}/${a.name}`] = entries;
      }
    } else {
      const entries = entriesIn(dir, true);
      if (entries.length) areas[e.name] = entries;
    }
  }
  const root = reach(shellEntries);
  const known = (set) => [...set].filter((n) => KNOWN_NAMESPACES.includes(n)).sort();
  const byArea = {};
  for (const [area, entries] of Object.entries(areas).sort(([a], [b]) => a.localeCompare(b))) {
    byArea[area] = known(reach(entries)).filter((n) => !root.has(n));
  }
  return { root: known(root), areas: byArea };
}

function render({ root, areas }) {
  const lines = [
    "// Generated by `node test/i18nRoutes/scan.js` — do not edit; test/i18nRoutes keeps it true (HARDENING_PLAN 5.6).",
    "",
    "/** What every page's browser gets: the namespaces the shells read. */",
    `export const ROOT_NAMESPACES: readonly string[] = ${JSON.stringify(root)};`,
    "",
    "/** What an area of the app adds, keyed by its folder under `app/`. */",
    "export const AREA_NAMESPACES: Readonly<Record<string, readonly string[]>> = {",
    ...Object.entries(areas).map(([a, ns]) => `  ${JSON.stringify(a)}: ${JSON.stringify(ns)},`),
    "};",
    "",
  ];
  return lines.join("\n");
}

module.exports = { routeNamespaces, render, KNOWN_NAMESPACES };

if (require.main === module) {
  const out = path.join(ROOT, "i18n", "routeNamespaces.ts");
  fs.writeFileSync(out, render(routeNamespaces()));
  console.log(`wrote ${path.relative(ROOT, out)}`);
}
