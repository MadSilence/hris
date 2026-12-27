import { searchItemHref } from "./searchKinds";

it("opens a found job on its own page", () => {
  expect(searchItemHref("JOB", { id: "j1", title: "Engineer" })).toBe("/settings/general/job-catalog/j1");
});

it("opens a policy in settings, and the reader's own one, which names no leave type, on their time off", () => {
  const policy = { id: "p1", title: "Annual leave" };
  expect(searchItemHref("TIME_OFF_POLICY", { ...policy, parentId: "l1" }, { userId: "me" })).toBe("/settings/time/leave-type/l1/policies/p1");
  expect(searchItemHref("TIME_OFF_POLICY", policy, { userId: "me" })).toBe("/organization/people/me/time-off");
  expect(searchItemHref("TIME_OFF_POLICY", policy)).toBeNull();
});
