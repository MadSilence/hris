import { renderHook } from "@testing-library/react";
import type { PayLineDTO, PayPeriodDTO } from "@/models/salary";
import { partialMock } from "@/test/types";
import { usePayLines } from "./usePayLines";

jest.mock("../hideAmounts", () => ({ useMoney: () => ({ money: () => "" }) }));
jest.mock("@/lib/date", () => ({
  ...jest.requireActual("@/lib/date"),
  useDisplayLanguage: () => "en",
  useDateStyle: () => "EUROPEAN",
}));

const detail = (dates: string[]) =>
  renderHook(() => usePayLines()).result.current.lineWords(
    partialMock<PayLineDTO>({ kind: "MISSING_DAYS", dates, days: dates.length, rate: null, amount: -100 }),
    partialMock<PayPeriodDTO>({ currency: "EUR" }),
    "card",
  ).detail;

it("names a month once after its days, and each month when the days cross into the next", () => {
  expect(detail(["2026-11-12", "2026-11-13"])).toBe("Thu 12, Fri 13 Nov");
  expect(detail(["2026-11-27", "2026-11-30", "2026-12-01"])).toBe("Fri 27, Mon 30 Nov, Tue 1 Dec");
});
