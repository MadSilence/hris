import { queryString } from "./queryString";

it("keeps the values that are set and escapes them", () => {
  expect(queryString({ q: "a & b", cursor: null, scope: undefined, tab: "", page: "2" })).toBe("?q=a+%26+b&page=2");
});

it("is empty when nothing is set, with no question mark left behind", () => {
  expect(queryString({ q: null })).toBe("");
});
