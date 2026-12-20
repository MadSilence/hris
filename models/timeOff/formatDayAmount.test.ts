import { dayAmountArgs, formatDayAmount } from "./formatDayAmount";

describe("formatDayAmount", () => {
  it("writes whole days without a decimal point", () => {
    expect(formatDayAmount(8, "en")).toBe("8");
  });

  it("writes a part of a day in the page's language", () => {
    expect(formatDayAmount(7.5, "en")).toBe("7.5");
    expect(formatDayAmount(7.5, "de")).toBe("7,5");
    expect(formatDayAmount(0.25, "de")).toBe("0,25");
  });

  it("writes a negative amount with a real minus sign", () => {
    expect(formatDayAmount(-3, "en")).toBe("−3");
    expect(formatDayAmount(-0.5, "de")).toBe("−0,5");
  });

  it("keeps the plural's count a number", () => {
    expect(dayAmountArgs(1.5, "de")).toEqual({ count: 1.5, amount: "1,5" });
  });
});
