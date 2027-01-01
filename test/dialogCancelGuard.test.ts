import fs from "fs";
import path from "path";

/*
 * A window with a Cancel in its footer has no ✕ in its corner. The dialog learns there is a Cancel only from
 * `DialogCancel`, so a plain `Button` labelled Cancel inside a file that draws a dialog would bring the ✕ back.
 * A Cancel that is not the window's way out is allowed below, with its reason.
 */

const ROOT = path.resolve(__dirname, "..");
const SCANNED = ["app", "components"];

const ALLOWED: Record<string, string> = {
  // The Cancel of the inline adjustment form inside the history window; the window itself is closed by its ✕.
  "components/modules/timeOff/BalanceHistoryDialog/BalanceHistoryDialog.tsx": "inline form",
  // "Cancel signing" is an action on the envelope, not a way out of a window.
  "components/modules/signing/components/SigningPanel.tsx": "an action",
};

const sources = (): { file: string; text: string }[] => {
  const out: { file: string; text: string }[] = [];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith(".tsx") && !entry.name.includes(".test.")) {
        out.push({ file: path.relative(ROOT, full).split(path.sep).join("/"), text: fs.readFileSync(full, "utf8") });
      }
    }
  };
  for (const dir of SCANNED) walk(path.join(ROOT, dir));
  return out;
};

const PLAIN_CANCEL = /<Button\b(?:[^>]|=>)*?>\s*\{\w+\("(?:[\w]+\.)*cancel"\)\}\s*<\/Button>/g;

// A form drawn inside another file's window has only the footer.
const drawsAWindow = (text: string) => text.includes("<DialogContent") || text.includes("<DialogFooter");

describe("a window's Cancel is DialogCancel", () => {
  it("draws no plain Cancel button in a file that renders a dialog or a dialog's footer", () => {
    const offenders: string[] = [];
    for (const { file, text } of sources()) {
      if (!drawsAWindow(text) || ALLOWED[file]) continue;
      for (const match of text.matchAll(PLAIN_CANCEL)) {
        offenders.push(`${file}:${text.slice(0, match.index).split("\n").length}`);
      }
    }
    expect(offenders).toEqual([]);
  });

  it("excuses only files that still need it", () => {
    const needed = sources().filter(({ text }) => drawsAWindow(text) && text.search(PLAIN_CANCEL) >= 0).map(({ file }) => file);
    expect(Object.keys(ALLOWED).filter((file) => !needed.includes(file))).toEqual([]);
  });

  it("still finds a plain Cancel, so a pass means something", () => {
    const sample = `<Button type="button" variant="secondary" onClick={() => close()}>\n  {tCommon("actions.cancel")}\n</Button>`;
    expect(sample.match(PLAIN_CANCEL)).toHaveLength(1);
  });
});
