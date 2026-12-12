import { renderHook } from "@testing-library/react";
import { usePayLines } from "./usePayLines";

jest.mock("../hideAmounts", () => ({ useMoney: () => ({ money: (n: number) => String(n) }) }));
jest.mock("@/lib/date", () => ({
  ...jest.requireActual("@/lib/date"),
  useDisplayLanguage: () => "en",
  useCompanyDateStyle: () => "EU",
}));

describe("a pay period's label", () => {
  beforeAll(() => jest.useFakeTimers().setSystemTime(new Date(2026, 11, 12)));
  afterAll(() => jest.useRealTimers());

  const label = (periodStart: string, periodEnd: string) =>
    renderHook(() => usePayLines()).result.current.periodLabel({ periodStart, periodEnd });

  it("has no year in this year", () => {
    expect(label("2026-11-01", "2026-11-30")).toBe("1–30 Nov");
  });

  it("names the year of a period in another year", () => {
    expect(label("2025-11-01", "2025-11-30")).toBe("1–30 Nov 2025");
  });

  it("names both years of a period across the new year", () => {
    expect(label("2026-12-01", "2027-01-14")).toBe("1 Dec 2026 – 14 Jan 2027");
  });
});
