/**
 * The ratchet: literal texts per file (`baseline.json`) may only go down; tighten with `npm run i18n:baseline`.
 * Exempt a line with a comment `i18n-exempt: <reason>` on it or the line above.
 */
import fs from "fs";
import os from "os";
import path from "path";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { BASELINE, ROOT, countLiterals, scanFile } = require("./scan.js") as {
  BASELINE: string;
  ROOT: string;
  countLiterals: () => Record<string, number>;
  scanFile: (absolute: string) => { line: number; text: string }[];
};

const baseline: Record<string, number> = JSON.parse(fs.readFileSync(BASELINE, "utf8"));
const current = countLiterals();

describe("literal texts in components (the i18n ratchet)", () => {
  it("no file has more literal texts than its baseline, and no new file has any", () => {
    const grown = Object.entries(current)
      .filter(([file, count]) => count > (baseline[file] ?? 0))
      .map(([file, count]) => {
        const sample = scanFile(`${ROOT}/${file}`)
          .slice(0, 3)
          .map((hit) => `    line ${hit.line}: "${hit.text}"`)
          .join("\n");
        return `${file}: ${count} (baseline ${baseline[file] ?? 0})\n${sample}`;
      });

    if (grown.length > 0) {
      throw new Error(
        "Words written into components instead of messages/<locale>/*.json — use t():\n" +
          grown.join("\n"),
      );
    }
  });

  it("reports where the baseline can be tightened", () => {
    const shrunk = Object.entries(baseline).filter(([file, count]) => (current[file] ?? 0) < count);
    if (shrunk.length > 0) {
      console.info(`i18n: ${shrunk.length} files have fewer literal texts than their baseline — run npm run i18n:baseline`);
    }
    expect(shrunk.length).toBeGreaterThanOrEqual(0);
  });
});

/** Each way a sentence is written into code, and the strings that are not sentences. */
describe("the scan itself", () => {
  const found = (code: string) => {
    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "i18n-")), "planted.tsx");
    fs.writeFileSync(file, code);
    try {
      return scanFile(file).map((hit) => hit.text);
    } finally {
      fs.rmSync(path.dirname(file), { recursive: true });
    }
  };

  it.each([
    ["a toast", `toast.success("The file is saved");`, "The file is saved"],
    ["an error set by hand", `setError("Pick a file first");`, "Pick a file first"],
    ["an action's refusal", `const refused = { errorMessage: "Pick a file first" };`, "Pick a file first"],
    ["a returned sentence", `const why = () => { return bad ? "Pick a file first" : null; };`, "Pick a file first"],
    ["an aria text", `const a = <div aria-roledescription="Movable card" />;`, "Movable card"],
  ])("finds %s", (_what, code, text) => {
    expect(found(code)).toEqual([text]);
  });

  it("passes a returned value, a key and an exempt line", () => {
    expect(found(`const role = () => { return "Admin"; }; const key = () => "states.empty";
      // i18n-exempt: technical, never shown
      setError("Pick a file first");`)).toEqual([]);
  });
});
