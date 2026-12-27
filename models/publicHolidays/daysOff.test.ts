import { daysOffOf } from "./daysOff";

describe("the days a holiday gives off", () => {
  it("moves the whole of a holiday of several days", () => {
    expect(daysOffOf({ holidayDate: "2027-12-25", endDate: "2027-12-26", observedDate: "2027-12-27" })).toEqual({
      from: "2027-12-27",
      to: "2027-12-28",
    });
  });

  it("counts days across a clock change", () => {
    expect(daysOffOf({ holidayDate: "2027-03-27", endDate: "2027-03-29", observedDate: null })).toEqual({
      from: "2027-03-27",
      to: "2027-03-29",
    });
  });
});
