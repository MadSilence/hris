import { lastDayOfLink } from "./reportShareLink";

describe("the last day a link works", () => {
  it("is the day before an end stored as midnight", () => {
    expect(lastDayOfLink("2027-01-21T00:00:00")).toBe("2027-01-20");
    expect(lastDayOfLink("2027-03-01T00:00")).toBe("2027-02-28");
  });

  it("is the end's own day when it stops during that day", () => {
    expect(lastDayOfLink("2027-01-09T19:56:46.948")).toBe("2027-01-09");
  });
});
