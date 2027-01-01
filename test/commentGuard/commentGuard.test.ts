/**
 * Comments say what and why in their own words. This catches the part a pattern can: a plan or screen code, a
 * document name or section, a story about a walk, Russian. A comment pointing at a document rots when the documents
 * are restructured. The backend's CommentGuardTest and the project's comment hook use the same patterns: change the
 * three together. `design/` is the designers' folder and `styles/noddo/` a vendored kit: neither is scanned.
 */
import { execFileSync } from "child_process";
import fs from "fs";
import path from "path";

const ROOT = path.resolve(__dirname, "../..");
const SKIP = ["design/", "styles/noddo/", "test/commentGuard/"];
const EXTENSIONS = new Set([".ts", ".tsx", ".js", ".mjs", ".cjs", ".css", ".yml", ".yaml"]);

const TOKEN = String.raw`(?:[A-Z]{1,4}(?:-Q?)?\d{1,2}[a-z]?|[A-Z]-[A-Z]\d{1,2}|\d{1,2}\.\d{1,2})`;
const NOT_A_CODE = /^(?:A[345]|H[1-6]|S3|R2|EC2|P2P|E2E|UTF-?8|V\d+|Q[1-4])$/;
const QUOTED = /"[^"\n]*"|`[^`\n]*`|\{@code [^}]*\}|\{@link [^}]*\}/g;

const RULES: { what: string; pattern: RegExp }[] = [
  { what: "a plan or screen code", pattern: new RegExp(String.raw`\s\(${TOKEN}(?:\s*[,/;]\s*${TOKEN})*\)`, "g") },
  { what: "a plan or screen code", pattern: /(?<![\w.-])(?:[A-Z]{1,3}(?:-Q?)?|[A-Z]-[A-Z])\d{1,2}[a-z]?(?:'s\b|\s*[:—–](?!\d))/g },
  { what: "a document section", pattern: /(?<!\d)(?<!\d )§/g },
  {
    what: "a document",
    pattern: /\b[A-Z][A-Z0-9_]{2,}\.md\b|\bspec\.md\b|\b(?:DECISIONS|HISTORY|TECH_DEBT|NEED_TO_DISCUSS|WALK_QUESTIONS|[A-Z]+_PLAN)\b/g,
  },
  { what: "a walk story", pattern: /\b(?:on|from|during|in) the walk\b|\bwalk of 20\d\d/gi },
  { what: "Russian", pattern: /[Ѐ-ӿ]/g },
];

/** A match made only of things that look like codes and are not — a paper size, a heading, a migration — is fine. */
const isProblem = (match: string): boolean => {
  const tokens = match.match(new RegExp(TOKEN, "g"));
  return !tokens || tokens.some((t) => !NOT_A_CODE.test(t));
};

export const problems = (text: string, ext: string): string[] => {
  const found: string[] = [];
  const hash = ext === ".yml" || ext === ".yaml";
  let block = false;
  text.split("\n").forEach((line, i) => {
    const s = line.trim();
    let comment: string | null = null;
    if (block || /^(\/\/|\/\*|\{\/\*|\*)/.test(s) || (hash && s.startsWith("#"))) {
      if (/^(\/\*|\{\/\*)/.test(s) && !s.slice(2).includes("*/")) block = true;
      else if (s.includes("*/")) block = false;
      comment = s;
    } else {
      const cut = line.indexOf(" // ");
      if (cut > 0 && !line.slice(Math.max(0, cut - 6), cut + 4).includes("://")) comment = line.slice(cut);
    }
    if (comment === null) return;
    const t = comment.replace(QUOTED, "");
    for (const { what, pattern } of RULES) {
      if ([...t.matchAll(pattern)].some((m) => isProblem(m[0]))) {
        found.push(`line ${i + 1}: ${what}: ${t.trim()}`);
        break;
      }
    }
  });
  return found;
};

/** The tracked files: build output and dependencies are not the code. */
const trackedFiles = (): string[] =>
  execFileSync("git", ["ls-files"], { cwd: ROOT, encoding: "utf8" })
    .split("\n")
    .filter((f) => EXTENSIONS.has(path.extname(f)) && !SKIP.some((p) => f.startsWith(p)))
    // A file deleted and not yet committed is still listed; it has no comment left to check.
    .filter((f) => fs.existsSync(path.join(ROOT, f)));

const SERVER = path.resolve(ROOT, "../hris-api/src/test/java/com/example/CommentGuardTest.java");

/** One spelling for a pattern both languages mean: a character for its `\\u` code, a brace or slash with no backslash. */
const spelt = (pattern: string): string =>
  pattern.replace(/\\u([0-9a-fA-F]{4})/g, (_, code: string) => String.fromCharCode(parseInt(code, 16))).replace(/\\([{}/])/g, "$1");

/** The value of a Java expression made of string literals and `TOKEN`. */
const javaText = (expression: string, token: string): string =>
  [...expression.matchAll(/"((?:[^"\\]|\\.)*)"|\bTOKEN\b/g)]
    .map(([, literal]) => (literal === undefined ? token : literal.replace(/\\(["\\])/g, "$1")))
    .join("");

/** The server's patterns, in the order they are written: the token, what is not a code, what is quoted, then the rules. */
const serverPatterns = (java: string): string[] => {
  const token = javaText(/String TOKEN = (.*);/.exec(java)?.[1] ?? "", "");
  const compiled = [...java.matchAll(/Pattern\.compile\(((?:"(?:[^"\\]|\\.)*"|TOKEN|[\s+])+)(, Pattern\.CASE_INSENSITIVE)?\)/g)]
    .map(([, expression, anyCase]) => spelt(javaText(expression, token)) + (anyCase ? " any case" : ""));
  // The first is the bare token, compiled to be searched for.
  return [spelt(token), ...compiled.slice(1)];
};

const ourPatterns = (): string[] => [
  spelt(TOKEN),
  spelt(NOT_A_CODE.source.replace(/^\^\(\?:|\)\$$/g, "")),
  spelt(QUOTED.source),
  ...RULES.map(({ pattern }) => spelt(pattern.source) + (pattern.flags.includes("i") ? " any case" : "")),
];

describe("comments cite no document and tell no story", () => {
  (fs.existsSync(SERVER) ? it : it.skip)("looks for what the server's guard looks for (needs hris-api beside hris)", () => {
    expect(serverPatterns(fs.readFileSync(SERVER, "utf8"))).toEqual(ourPatterns());
  });

  it("finds nothing in the code", () => {
    const found = trackedFiles().flatMap((file) =>
      problems(fs.readFileSync(path.join(ROOT, file), "utf8"), path.extname(file)).map((p) => `${file} ${p}`),
    );
    expect(found).toEqual([]);
  });

  it("catches what it is for, and nothing else", () => {
    expect(problems("// The count beside a view (B5).", ".ts")).toHaveLength(1);
    expect(problems("/** M18's step tiles. */", ".ts")).toHaveLength(1);
    expect(problems("// See DESIGN_SYSTEM.md § 4.", ".ts")).toHaveLength(1);
    expect(problems("{/* Found on the walk. */}", ".tsx")).toHaveLength(1);
    expect(problems("// RFC 6749 § 5.2: a 400, not a 401.", ".ts")).toEqual([]);
    expect(problems("/** A4 paper, an H1, the V38 CHECK. */", ".ts")).toEqual([]);
    expect(problems('const s = "(B5)";', ".ts")).toEqual([]);
  });
});
