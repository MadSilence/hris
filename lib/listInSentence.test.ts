import { listInSentence } from "./listInSentence";

it("writes a list in the page's language, English without a comma before the last word", () => {
  expect(listInSentence(["1 Jan", "1 Apr", "1 Jul"], "conjunction", "en-US")).toBe("1 Jan, 1 Apr and 1 Jul");
  expect(listInSentence(["A", "B", "C"], "disjunction", "en-US")).toBe("A, B or C");
  expect(listInSentence(["A", "B", "C"], "conjunction", "de")).toBe("A, B und C");
  expect(listInSentence(["A"])).toBe("A");
  expect(listInSentence([])).toBe("");
});
