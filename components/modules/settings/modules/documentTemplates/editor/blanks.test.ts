import { blanksOf } from "./blanks";

const blank = (id: string, text = "____") => ({ type: "blank", attrs: { id, text, suggestion: null } });
const words = (text: string) => ({ type: "text", text });
const near = (...content: unknown[]) => blanksOf(JSON.stringify({ type: "doc", content })).map((b) => [b.before, b.after]);

it("tells a blank by the few words around it", () => {
  expect(near({ type: "paragraph", content: [words("Signed. The contract is made on "), blank("a"), words(" by us and "), blank("b"), words(" (“the Employee”).")] })).toEqual([
    ["is made on", ""],
    ["by us and", ""],
  ]);
  expect(near({ type: "paragraph", content: [words("Earns "), blank("a"), words(" EUR a month")] })).toEqual([["Earns", "EUR a"]]);
});

it("tells one that opens its line by the words after it, not by a blank before", () => {
  const line = (...content: unknown[]) => ({ type: "paragraph", content });
  expect(near(line(words("Department")), line(blank("a")), line(blank("b"), words(" agrees.")))).toEqual([
    ["Department", ""],
    ["", "agrees."],
  ]);
});

it("tells one alone in its table cell by the cell before it", () => {
  const cell = (...content: unknown[]) => ({ type: "tableCell", content: [{ type: "paragraph", content }] });
  expect(near({ type: "table", content: [{ type: "tableRow", content: [cell(words("Start date")), cell(blank("a"))] }] })).toEqual([["Start date", ""]]);
});
