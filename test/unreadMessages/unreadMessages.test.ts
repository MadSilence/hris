/** Every English word in the catalogue is read somewhere: a leftover is translated, reviewed and never seen. */
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { unread, unreadKeys } = require("./find.js") as {
  unread: () => string[];
  unreadKeys: (keys: string[], texts: [string, string][]) => string[];
};

it("has no key nothing reads", () => {
  expect(unread()).toEqual([]);
});

it("tells a key that is read, whole or in parts, from one that is not", () => {
  const keys = ["area.title", "area.kind.SIGN", "area.kind.Time off", "area.steps.first.name", "area.box.gone", "other.title", "errors.X1"];
  const source: [string, string] = ["a.tsx", `
    const t = useTranslations("area");
    t("title"); t(\`kind.\${kind}\`); t.raw("steps.first"); const said = "gone";
  `];
  expect(unreadKeys(keys, [source])).toEqual(["area.box.gone", "other.title"]);
});
