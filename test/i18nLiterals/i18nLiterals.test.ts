/**
 * No component holds a word of its own: every text comes from the catalogues.
 * Exempt a line with a comment `i18n-exempt: <reason>` on it or the line above.
 */
import fs from "fs";
import os from "os";
import path from "path";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { literals, scanFile } = require("./scan.js") as {
  literals: () => string[];
  scanFile: (absolute: string) => { line: number; text: string }[];
};

describe("literal texts in components", () => {
  it("are none: words live in messages/<locale>/*.json and are read with t()", () => {
    expect(literals()).toEqual([]);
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
