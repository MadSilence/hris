import { columnFor } from "./useDayColumns";
import { MIN_COLUMN } from "./DayRow";

// The page's grid: the person column and the totals beside the days.
const PINNED = 230 + 110;

describe("a day's width", () => {
  it("fits a 31-day period beside the pinned columns at 1710 and at 1470", () => {
    for (const width of [1374, 1134]) {
      expect(columnFor(width, 31, PINNED) * 31 + PINNED).toBeLessThanOrEqual(width);
    }
  });

  it("fits the profile's strip beside its card at 1470", () => {
    expect(columnFor(734, 31, 0) * 31).toBeLessThanOrEqual(734);
  });

  it("keeps the least width, and scrolls, only where the days cannot share the space", () => {
    expect(columnFor(600, 31, PINNED)).toBe(MIN_COLUMN);
  });
});
