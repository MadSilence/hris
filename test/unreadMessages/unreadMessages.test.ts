import fs from "fs";
import path from "path";

/** Every English word in the catalogue is read somewhere: a leftover is translated, reviewed and never seen. */
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { unread, unreadKeys, allKeys, OPEN, ROOT } = require("./find.js") as {
  unread: () => string[];
  unreadKeys: (keys: string[], texts: [string, string][]) => string[];
  allKeys: () => string[];
  OPEN: { keys: RegExp; reader: string }[];
  ROOT: string;
};

it("has no key nothing reads", () => {
  expect(unread()).toEqual([]);
});

it("excuses only families that exist, each with a reader that exists", () => {
  const keys = allKeys();
  expect(OPEN.filter(({ keys: open, reader }) => !keys.some((key) => open.test(key)) || !fs.existsSync(path.join(ROOT, reader)))).toEqual([]);
});

it("tells a key that is read, whole or in parts, from one that is not", () => {
  const keys = ["area.title", "area.kind.SIGN", "area.kind.Time off", "area.steps.first.name", "area.box.gone", "other.title", "errors.X1"];
  const source: [string, string] = ["a.tsx", `
    const t = useTranslations("area");
    t("title"); t(\`kind.\${kind}\`); t.raw("steps.first"); const said = "gone";
  `];
  expect(unreadKeys(keys, [source])).toEqual(["area.box.gone", "other.title"]);
});

it("does not take a word of another file for a key", () => {
  const reader: [string, string] = ["a.tsx", `const t = useTranslations("area.box"); t("title");`];
  const elsewhere: [string, string] = ["b.tsx", `const column = { gone: "hint" }; useTranslations("other")("gone");`];
  expect(unreadKeys(["area.box.title", "area.box.gone", "area.box.hint"], [reader, elsewhere])).toEqual(["area.box.gone", "area.box.hint"]);
});

it("follows a translator handed over by type, and a value computed elsewhere", () => {
  const types: [string, string] = ["i18n.ts", `export type AreaT = ReturnType<typeof useTranslations<"area">>; export type Words = { t: AreaT };`];
  const handed: [string, string] = ["words.ts", `const say = ({ t }: Words) => t("handed");`];
  const computed: [string, string] = ["c.tsx", `const t = useTranslations("states"); t(state);`];
  const values: [string, string] = ["model.ts", `export type State = "DONE";`];
  expect(unreadKeys(["area.handed", "area.left", "states.DONE", "states.LOST"], [types, handed, computed, values])).toEqual(["area.left", "states.LOST"]);
});
