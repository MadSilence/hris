/**
 * Two modules that import each other cannot be read, moved or tested apart. The pairs that exist are listed in
 * `mutualPairs.json`; a new one fails here, and so does a listed one that is gone, so the list only gets shorter.
 */
import fs from "fs";
import path from "path";
import knownPairs from "./mutualPairs.json";

const MODULES = path.resolve(__dirname, "../../components/modules");
const IMPORT = /(?:from|import)\s*\(?\s*["']([^"']+)["']/g;

const sources = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return sources(full);
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [full] : [];
  });

const moduleOf = (file: string, imported: string): string | null => {
  if (imported.startsWith("@/components/modules/")) return imported.split("/")[3] ?? null;
  if (!imported.startsWith(".")) return null;
  const inside = path.relative(MODULES, path.resolve(path.dirname(file), imported));
  return inside.startsWith("..") ? null : (inside.split(path.sep)[0] ?? null);
};

export const mutualPairs = (edges: Map<string, Set<string>>): string[] =>
  [...edges]
    .flatMap(([from, targets]) => [...targets].filter((to) => from < to && edges.get(to)?.has(from)).map((to) => `${from} <-> ${to}`))
    .sort();

const readEdges = (): Map<string, Set<string>> => {
  const edges = new Map<string, Set<string>>();
  for (const file of sources(MODULES)) {
    const from = path.relative(MODULES, file).split(path.sep)[0];
    for (const [, imported] of fs.readFileSync(file, "utf8").matchAll(IMPORT)) {
      const to = moduleOf(file, imported);
      if (!to || to === from) continue;
      edges.set(from, (edges.get(from) ?? new Set()).add(to));
    }
  }
  return edges;
};

describe("modules that import each other", () => {
  it("finds a pair, and only when both sides import", () => {
    const edges = new Map([
      ["a", new Set(["b", "c"])],
      ["b", new Set(["a"])],
    ]);
    expect(mutualPairs(edges)).toEqual(["a <-> b"]);
  });

  it("are the ones already known", () => {
    expect(mutualPairs(readEdges())).toEqual(knownPairs);
  });
});

/** The person's own settings are what every page reads; any other module is a screen's. */
const SHARED_MODULES = ["userSettings"];

describe("the shared hooks and providers", () => {
  it("import no screen's module", () => {
    const root = path.resolve(__dirname, "../..");
    const found = ["components/hooks", "components/providers"].flatMap((dir) =>
      sources(path.join(root, dir)).flatMap((file) =>
        [...fs.readFileSync(file, "utf8").matchAll(IMPORT)]
          .map(([, imported]) => moduleOf(file, imported))
          .filter((to): to is string => to !== null && !SHARED_MODULES.includes(to))
          .map((to) => `${path.relative(root, file).split(path.sep).join("/")} -> ${to}`)));
    expect(found).toEqual([]);
  });
});
