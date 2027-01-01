import fs from "fs";
import path from "path";

/*
 * A server action whose request never arrives rejects in the browser. Awaited bare, with the button freed on the next
 * line, it leaves the button spinning for ever and says nothing: such a call goes through `answered`.
 */

const ROOT = path.resolve(__dirname, "..");

/** Still bare. A file leaves this list when it is put right; none is added. */
const STILL_BARE = new Set<string>([
  "components/modules/assistant/chat/answers/ActionCard.tsx",
  "components/modules/assistant/chat/FlowDraftCard.tsx",
  "components/modules/assistant/chat/HubDraftCard.tsx",
  "components/modules/demo/trial/AskWindow.tsx",
  "components/modules/emailChange/components/ConfirmEmailContainer.tsx",
  "components/modules/firstRun/components/TimeLanguageWindow.tsx",
  "components/modules/firstRun/components/WelcomeContainer.tsx",
  "components/modules/identity/components/RemovePasswordDialog.tsx",
  "components/modules/identity/components/SignInMethodsSection.tsx",
  "components/modules/identity/components/sso/GroupRoles.tsx",
  "components/modules/mfa/components/TwoStepSection.tsx",
  "components/modules/organization/modules/profile/components/UserDataHeader/modals/PersonDelegateDialog/PersonDelegateDialog.tsx",
  "components/modules/passwordReset/components/ResetPasswordContainer.tsx",
]);

/** `await somethingAction(…);` and then the busy state let go, in the same block. An `on…Action` is a prop: whoever passes it answers. */
const BARE = /await\s(?!answered\()[^;]*?\b(?!on[A-Z])\w+Action\([^;]*;\s*set(?:Busy|Saving|Sending|Pending|Loading|Running|Submitting|Working|Checking)\w*\((?:false|null)\);/g;

const bareIn = (text: string) => [...text.matchAll(BARE)].filter((match) => !match[0].includes("answered("));

const sources = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return sources(full);
    return /\.tsx?$/.test(entry.name) && !entry.name.includes(".test.") ? [full] : [];
  });

it("frees a button only after an answer that always comes", () => {
  const offenders = ["app", "components"].flatMap((folder) => sources(path.join(ROOT, folder))).flatMap((file) => {
    const name = path.relative(ROOT, file).split(path.sep).join("/");
    const text = fs.readFileSync(file, "utf8");
    return STILL_BARE.has(name) ? [] : bareIn(text).map((match) => `${name}:${text.slice(0, match.index).split("\n").length}`);
  });
  expect(offenders).toEqual([]);
});

it("still finds a bare call in every file on the list", () => {
  expect([...STILL_BARE].filter((name) => bareIn(fs.readFileSync(path.join(ROOT, name), "utf8")).length === 0)).toEqual([]);
});

it("tells a bare call from an answered one", () => {
  expect(bareIn("const r = await saveAction({ id });\n    setBusy(false);")).toHaveLength(1);
  expect(bareIn("const r = kind ? await aAction(id)\n : await bAction(id);\n setBusy(null);")).toHaveLength(1);
  expect(bareIn("const r = await answered(saveAction({ id }));\n    setBusy(false);")).toHaveLength(0);
  expect(bareIn("const r = await saveAction({ id });\n    if (r) return;\n    setBusy(false);")).toHaveLength(0);
});
