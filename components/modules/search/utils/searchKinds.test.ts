import { searchItemHref } from "./searchKinds";

it("opens a found job on its own page", () => {
  expect(searchItemHref("JOB", { id: "j1", title: "Engineer" })).toBe("/settings/general/job-catalog/j1");
});
