import { viewFromParams } from "./useAttendanceView";

describe("the grouping in the Attendance page's address", () => {
  it.each([
    ["group=team", "team"],
    ["group=department", "department"],
    ["group=office", "none"],
    ["", "none"],
  ])("reads %p as %p", (query, group) => {
    expect(viewFromParams(new URLSearchParams(query)).group).toBe(group);
  });
});
