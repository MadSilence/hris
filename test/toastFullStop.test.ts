/**
 * A toast has no full stop at its end; a toast of two sentences keeps the stop between them. `showSuccess` and
 * `explain` drop a last stop at runtime, but a direct `toast.*` or an undo card shows the catalogue as written, so the
 * catalogue itself is held to the rule. The keys are found where a toast is raised: a string literal inside the call
 * that names a message under one of the file's translators.
 */
import fs from "fs";
import path from "path";

import en from "@/messages/en";

type Tree = { [key: string]: string | Tree };

const ROOT = path.resolve(__dirname, "..");
const SOURCES = ["app", "components", "lib"];
const RAISERS = /\b(?:toast(?:\.success|\.error|\.message|\.info|\.warning)?|showUndoToast|showSuccess|explain|holdWithUndo|actOrToast|withUndo)\(/g;
const TRANSLATOR = /(?:useTranslations|getTranslations)\((?:"([\w.]+)")?/g;

const filesUnder = (dir: string, into: string[] = []): string[] => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) filesUnder(full, into);
    else if (/\.tsx?$/.test(entry.name) && !/\.test\./.test(entry.name)) into.push(full);
  }
  return into;
};

const messageAt = (key: string): string | undefined => {
  let node: string | Tree | undefined = en as unknown as Tree;
  for (const part of key.split(".")) node = typeof node === "object" ? node[part] : undefined;
  return typeof node === "string" ? node : undefined;
};

/** The argument text of a call whose opening parenthesis ends at `from`. */
const argumentsFrom = (source: string, from: number): string => {
  let depth = 1;
  let i = from;
  while (depth > 0 && i < source.length) {
    if (source[i] === "(") depth++;
    else if (source[i] === ")") depth--;
    i++;
  }
  return source.slice(from, i);
};

const toastMessages = (): Map<string, string> => {
  const found = new Map<string, string>();
  for (const file of SOURCES.flatMap((dir) => filesUnder(path.join(ROOT, dir)))) {
    const source = fs.readFileSync(file, "utf8");
    const namespaces = new Set([...source.matchAll(TRANSLATOR)].map((m) => m[1] ?? ""));
    if (namespaces.size === 0) continue;
    for (const call of source.matchAll(RAISERS)) {
      const args = argumentsFrom(source, call.index! + call[0].length);
      for (const literal of args.matchAll(/"([\w.]+)"/g)) {
        // An action's label ("Undo", "Try again") is a button, not the toast's sentence.
        if (/label:[^,]*$/.test(args.slice(Math.max(0, literal.index! - 30), literal.index))) continue;
        for (const namespace of namespaces) {
          const key = namespace ? `${namespace}.${literal[1]}` : literal[1];
          const message = messageAt(key);
          if (message !== undefined) found.set(key, message);
        }
      }
    }
  }
  return found;
};

describe("toast texts", () => {
  const messages = toastMessages();

  it("finds the toasts it checks", () => {
    expect(messages.size).toBeGreaterThan(100);
  });

  it("no toast ends with a full stop", () => {
    const stopped = [...messages].filter(([, text]) => /(?<!\.)\.\s*$/.test(text)).map(([key, text]) => `${key}: ${text}`);
    expect(stopped).toEqual([]);
  });
});
