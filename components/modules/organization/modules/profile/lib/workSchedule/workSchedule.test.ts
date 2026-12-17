import { shortDayName, weeklyHours, workingDaysText } from "./workSchedule";

const name = (day: string) => shortDayName(day, "en-GB");

describe("work schedule words", () => {
  it("spans three days or more in a row and lists the rest", () => {
    expect(workingDaysText(["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"], name)).toBe("Mon–Fri");
    expect(workingDaysText(["FRIDAY", "MONDAY", "WEDNESDAY"], name)).toBe("Mon, Wed, Fri");
    expect(workingDaysText(["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "SATURDAY"], name)).toBe("Mon–Thu, Sat");
    expect(workingDaysText([], name)).toBe("");
  });

  it("says the hours with at most one decimal", () => {
    expect(weeklyHours(2400, "en-GB")).toBe("40");
    expect(weeklyHours(2250, "en-GB")).toBe("37.5");
  });
});
