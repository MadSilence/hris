import { findAnchors } from "./pdfMarks";

const item = (str: string, x: number, y: number) => ({ str, transform: [2, 0, 0, 2, x, y] });

it("finds a hidden text where it starts, whole or cut into several runs", () => {
  const items = [item("Phone ", 10, 700), item("", 0, 0), item("[[noddo-", 80, 700), item("fill:a1]]", 90, 700), item("and [[noddo-fill:b2]]", 20, 650)];
  const found = findAnchors(items, ["[[noddo-fill:a1]]", "[[noddo-fill:b2]]", "[[noddo-fill:gone]]"]);
  expect(found.get("[[noddo-fill:a1]]")).toEqual({ x: 80, y: 700 });
  expect(found.get("[[noddo-fill:b2]]")).toEqual({ x: 20, y: 650 });
  expect(found.has("[[noddo-fill:gone]]")).toBe(false);
});
