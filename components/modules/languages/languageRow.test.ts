import { languageRow, savedLanguages } from "./languageRow";

describe("savedLanguages", () => {
  it("keeps a language stored without a level, and drops a new row still on Pick one", () => {
    const stored = languageRow("a", { language: "English" });
    expect(savedLanguages([stored, { key: "b", language: "Polish", level: null }])).toEqual([{ language: "English" }]);
    expect(savedLanguages([{ ...stored, level: "ELEMENTARY" as never }])).toEqual([{ language: "English", level: "ELEMENTARY" }]);
  });
});
