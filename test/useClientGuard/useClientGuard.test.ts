/**
 * A module that calls React's client-only hooks, or creates a context, is marked "use client". Without the mark it is fine while only client
 * components import it, and the first server page that reaches it through a barrel answers 500 — nothing before
 * request time notices: tsc, eslint and jest all pass it.
 */
import fs from "fs";
import path from "path";

const ROOT = path.resolve(__dirname, "../..");
const FOLDERS = ["app", "components", "lib", "hooks", "models", "api"];
const CLIENT_HOOK =
  /import\s*\{[^}]*\b(?:useEffect|useLayoutEffect|useState|useReducer|useRef|useSyncExternalStore|createContext)\b[^}]*\}\s*from\s*["']react["']/;
const MARKED = /^\s*(?:\/\/[^\n]*\n\s*|\/\*[\s\S]*?\*\/\s*)*["']use client["']/;

const sources = (dir: string): string[] => {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === "node_modules" ? [] : sources(full);
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [full] : [];
  });
};

export const unmarked = (text: string): boolean => CLIENT_HOOK.test(text) && !MARKED.test(text);

describe("client-only hooks", () => {
  it("are imported only by modules marked use client", () => {
    const offenders = FOLDERS.flatMap((folder) => sources(path.join(ROOT, folder)))
      .filter((file) => unmarked(fs.readFileSync(file, "utf8")))
      .map((file) => path.relative(ROOT, file));
    expect(offenders).toEqual([]);
  });

  it("can tell a marked module from an unmarked one", () => {
    expect(unmarked('import { useEffect } from "react";\n')).toBe(true);
    expect(unmarked('import { createContext, useContext } from "react";\n')).toBe(true);
    expect(unmarked('"use client";\nimport { useEffect } from "react";\n')).toBe(false);
    expect(unmarked('import { useMemo } from "react";\n')).toBe(false);
  });
});
