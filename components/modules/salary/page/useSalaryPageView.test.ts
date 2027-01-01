import { salaryViewFromParams } from "./useSalaryPageView";

it("opens the current period for a period that is no day", () => {
  const period = (value: string) => salaryViewFromParams(new URLSearchParams({ period: value })).period;
  expect(period("2026-12-01")).toBe("2026-12-01");
  expect(period("2026-13-45")).toBeNull();
  expect(period("2026-02-30")).toBeNull();
});
