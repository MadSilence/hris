import words from "@/messages/en/reportEditor.json";
import { KNOWN_MEASURES, MEASURE_GROUPS, SPLIT_CATALOGUE, SPLIT_GROUPS } from "./editorCatalogue";

// The editor casts a measure's key to look it up, so a missing word passes the type check and shows the raw key.
describe("every line the editor offers has its words", () => {
  it("each measure has a name", () => {
    const names: Record<string, string> = words.measures;
    expect(KNOWN_MEASURES.filter((id) => !names[id])).toEqual([]);
  });

  it("each group, of what to count and of splits, has a heading", () => {
    const headings: Record<string, string> = words.groups;
    expect([...MEASURE_GROUPS, ...SPLIT_GROUPS].filter((g) => !headings[g])).toEqual([]);
  });

  it("each split field has a name", () => {
    const fields: Record<string, string> = words.fields;
    const missing = Object.values(SPLIT_CATALOGUE)
      .flat()
      .filter((entry) => !fields[entry.key]);
    expect(missing).toEqual([]);
  });
});
