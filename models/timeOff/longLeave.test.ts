import { longLeaveOf } from "./longLeave";

const once = { unit: "DAYS", countingMode: "CALENDAR_DAYS", renewalType: "MANUAL" };

describe("longLeaveOf", () => {
  it.each([
    [1080, { unit: "years", count: 3 }],
    [360, { unit: "years", count: 1 }],
    [98, { unit: "weeks", count: 14 }],
    [7, { unit: "weeks", count: 1 }],
    [365, null],
    [15, null],
    [0, null],
  ])("reads %s days given once as %o", (days, words) => {
    expect(longLeaveOf(once, days)).toEqual(words);
  });

  it("leaves a yearly amount, working days and hours as they are", () => {
    expect(longLeaveOf({ ...once, renewalType: "YEARLY_FIXED_DATE" }, 28)).toBeNull();
    expect(longLeaveOf({ ...once, countingMode: "WORKING_DAYS" }, 28)).toBeNull();
    expect(longLeaveOf({ ...once, unit: "HOURS" }, 28)).toBeNull();
    expect(longLeaveOf(undefined, 28)).toBeNull();
  });
});
