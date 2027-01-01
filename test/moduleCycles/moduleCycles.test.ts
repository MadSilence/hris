/**
 * Two modules that import each other cannot be read, moved or tested apart. The pairs that exist are listed in
 * `mutualPairs.json`; a new one fails here, and so does a listed one that is gone, so the list only gets shorter.
 * A longer ring has no pair in it, so the size of the largest one is recorded too, and may only fall.
 */
import fs from "fs";
import path from "path";
import knownPairs from "./mutualPairs.json";
import knownReaches from "./reachesIntoScreens.json";

/** How many modules can each reach all the others. Lower it when the ring gets smaller; never raise it. */
const LARGEST_RING = 22;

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

const reachableFrom = (start: string, edges: Map<string, Set<string>>): Set<string> => {
  const seen = new Set<string>();
  const waiting = [start];
  for (let at = waiting.pop(); at !== undefined; at = waiting.pop()) {
    for (const to of edges.get(at) ?? []) {
      if (seen.has(to)) continue;
      seen.add(to);
      waiting.push(to);
    }
  }
  return seen;
};

/** The modules of the largest ring: each reaches every other. Empty when nothing leads back to itself. */
export const largestRing = (edges: Map<string, Set<string>>): string[] => {
  const reach = new Map([...edges.keys()].map((from) => [from, reachableFrom(from, edges)]));
  return [...reach]
    .map(([from, targets]) => [...targets].filter((to) => reach.get(to)?.has(from)).sort())
    .reduce((largest, ring) => (ring.length > largest.length ? ring : largest), []);
};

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

describe("the largest ring of modules", () => {
  it("is found through modules that never import each other directly, and leaves out what only leads to it", () => {
    const edges = new Map([
      ["a", new Set(["b"])],
      ["b", new Set(["c"])],
      ["c", new Set(["a", "d"])],
      ["e", new Set(["a"])],
    ]);
    expect(largestRing(edges)).toEqual(["a", "b", "c"]);
    expect(largestRing(new Map([["a", new Set(["b"])]]))).toEqual([]);
  });

  it("is no larger than it was, and the recorded size follows it down", () => {
    const ring = largestRing(readEdges());
    expect({ size: ring.length, ring }).toEqual({ size: LARGEST_RING, ring });
  });
});

/** The person's own settings are what every page reads; any other module is a screen's. */
const SHARED_MODULES = ["userSettings"];

/** What screens are built on. The reaches that exist are listed in `reachesIntoScreens.json`, and the list only gets shorter. */
const BELOW_SCREENS = [
  "api",
  "components/audience",
  "components/auth",
  "components/hooks",
  "components/layout",
  "components/providers",
  "components/ui",
  "config",
  "lib",
  "models",
];

describe("the code under the screens", () => {
  it("imports no screen's module beyond the ones already known", () => {
    const root = path.resolve(__dirname, "../..");
    const found = BELOW_SCREENS.flatMap((dir) =>
      sources(path.join(root, dir)).flatMap((file) =>
        [...fs.readFileSync(file, "utf8").matchAll(IMPORT)]
          .map(([, imported]) => moduleOf(file, imported))
          .filter((to): to is string => to !== null && !SHARED_MODULES.includes(to))
          .map((to) => `${path.relative(root, file).split(path.sep).join("/")} -> ${to}`)));
    expect([...new Set(found)].sort()).toEqual(knownReaches);
  });
});
