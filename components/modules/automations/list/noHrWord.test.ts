import fs from "fs";
import path from "path";

/** The product never says "HR"; a role a company names "HR lead" is its data, not a word of ours. */
describe("the automations' catalogues", () => {
  const dir = path.resolve(__dirname, "../../../../messages");
  const languages = fs.readdirSync(dir, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name);
  const files = languages.flatMap((lang) =>
    fs.readdirSync(path.join(dir, lang)).filter((f) => f.startsWith("automations")).map((f) => path.join(lang, f)),
  );

  it.each(files)("%s does not say HR", (file) => {
    const text = fs.readFileSync(path.join(dir, file), "utf8");
    expect(text.match(/\bHR\b/g) ?? []).toEqual([]);
  });
});
