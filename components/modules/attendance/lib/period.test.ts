import { formatMinutes } from "@/models/attendance";
import {
  minutesOfDay,
  parseDuration,
  spanMinutes,
} from "@/components/modules/attendance/lib/period";

describe("typed times and durations", () => {
  it("spells a duration as hours and minutes", () => {
    expect(formatMinutes(450)).toBe("7:30");
    expect(formatMinutes(480)).toBe("8:00");
    expect(formatMinutes(5)).toBe("0:05");
    expect(formatMinutes(0)).toBe("0:00");
    expect(formatMinutes(100 * 60)).toBe("100:00");
  });

  it("measures a span of one day and refuses one that does not run forwards", () => {
    expect(minutesOfDay("09:30")).toBe(570);
    expect(minutesOfDay("9:30")).toBeNull();
    expect(minutesOfDay("24:00")).toBeNull();
    expect(spanMinutes("09:00", "17:30")).toBe(510);
    // Not a night shift — a typo. Crossing midnight needs a second date.
    expect(spanMinutes("17:00", "09:00")).toBeNull();
    expect(spanMinutes("09:00", "09:00")).toBeNull();
    expect(spanMinutes("09:00", "")).toBeNull();
  });

  it("reads a duration typed either way", () => {
    expect(parseDuration("7:30")).toBe(450);
    expect(parseDuration("7.5")).toBe(450);
    expect(parseDuration("7,5")).toBe(450);
    expect(parseDuration(" 8 ")).toBe(480);
    expect(parseDuration("")).toBeNull();
    expect(parseDuration("7:75")).toBeNull();
    expect(parseDuration("eight")).toBeNull();
    expect(parseDuration("-1")).toBeNull();
  });
});
