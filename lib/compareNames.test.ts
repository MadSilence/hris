import { compareNames } from "./compareNames";

afterEach(() => {
  document.documentElement.lang = "";
});

it("sorts by the page's alphabet", () => {
  const names = ["Zofia", "Ängla", "Anna"];
  document.documentElement.lang = "sv";
  expect([...names].sort(compareNames)).toEqual(["Anna", "Zofia", "Ängla"]);
  document.documentElement.lang = "de";
  expect([...names].sort(compareNames)).toEqual(["Ängla", "Anna", "Zofia"]);
});
