import fs from "fs";
import path from "path";

/*
 * An error's own text may be the browser's or the framework's, in English in every language. `messageForError` and
 * `reasonOf` tell those from a sentence written for a person; a screen never reads `error.message` by itself.
 */

const ROOT = path.resolve(__dirname, "..");
const TIME_OFF = "components/modules/settings/modules/time/timeOff/timeOffPolicies/components/";

/** Still raw. A file leaves this list when it is put right; none is added. */
const STILL_RAW = new Set<string>([
  `${TIME_OFF}SwitchPolicyDialog/SwitchPolicyDialog.tsx`,
  `${TIME_OFF}TimeOffMain/TimeOffMain.tsx`,
  `${TIME_OFF}wizard/PolicyWizardModal.tsx`,
  "components/modules/timeOff/AssignTimeOffPolicyModal/AssignTimeOffPolicyModal.tsx",
  "components/modules/timeOff/BalanceHistoryDialog/BalanceHistoryDialog.tsx",
  "components/modules/timeOff/CancelLeaveRequestDialog/CancelLeaveRequestDialog.tsx",
  "components/modules/timeOff/RequestTimeOffModal/RequestTimeOffModal.tsx",
]);

const RAW = /([\w.]+) instanceof Error\b[^?;\n]*\?\s*\1\.message/;

const sources = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return sources(full);
    return /\.tsx?$/.test(entry.name) && !entry.name.includes(".test.") ? [full] : [];
  });

it("shows no error's raw text", () => {
  const offenders = ["app", "components"]
    .flatMap((folder) => sources(path.join(ROOT, folder)))
    .filter((file) => RAW.test(fs.readFileSync(file, "utf8")))
    .map((file) => path.relative(ROOT, file).split(path.sep).join("/"))
    .filter((name) => !STILL_RAW.has(name));
  expect(offenders).toEqual([]);
});

it("knows raw text when it sees it", () => {
  expect(RAW.test("setError(e instanceof Error ? e.message : null)")).toBe(true);
  expect(RAW.test('setError(e instanceof Error && e.message ? e.message : t("failed"))')).toBe(true);
  expect(RAW.test("message={save.error instanceof Error ? save.error.message : null}")).toBe(true);
  expect(RAW.test("setError(messageForError(e))")).toBe(false);
});
