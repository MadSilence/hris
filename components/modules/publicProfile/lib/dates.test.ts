import { nextBirthday, spanOf } from "./dates";

describe("the public profile's dates", () => {
  const today = new Date(2026, 11, 17);

  it("counts the days to the next birthday, rolling to next year once it passed", () => {
    expect(nextBirthday({ month: 12, day: 17 }, today).days).toBe(0);
    expect(nextBirthday({ month: 12, day: 20 }, today).days).toBe(3);
    expect(nextBirthday({ month: 3, day: 14 }, today).date.getFullYear()).toBe(2027);
  });

  it("keeps 29 February on 28 February in an ordinary year", () => {
    const leapDay = { month: 2, day: 29 };
    expect(nextBirthday(leapDay, new Date(2027, 0, 1)).date).toEqual(new Date(2027, 1, 28));
    expect(nextBirthday(leapDay, new Date(2027, 1, 28)).days).toBe(0);
    expect(nextBirthday(leapDay, new Date(2027, 2, 1)).date).toEqual(new Date(2028, 1, 29));
  });

  it("measures the time at the company in whole months", () => {
    expect(spanOf("2023-06-12", today)).toEqual({ years: 3, months: 6 });
    expect(spanOf("2023-07-20", today)).toEqual({ years: 3, months: 4 });
    expect(spanOf("2027-01-01", today)).toBeNull();
  });
});
