import { render, screen } from "@testing-library/react";
import type { SalaryHistoryPointDTO } from "@/models/salary";
import { earlierCurrency } from "./PeriodAndHistory";
import { MoneyInput } from "../components/MoneyInput";

const point = (effectiveFrom: string, amount: number, currency: string, extra: Partial<SalaryHistoryPointDTO> = {}): SalaryHistoryPointDTO => ({
  effectiveFrom,
  amount,
  currency,
  basis: "MONTH",
  kind: "RAISE",
  percent: null,
  scheduled: false,
  ...extra,
});

describe("a salary across a currency change (WALK_QUESTIONS § 55.1, 2026-12-03)", () => {
  it("names the earlier currency and its last day under the chart", () => {
    const history = [point("2018-03-01", 4000, "EUR"), point("2024-01-01", 4500, "EUR"), point("2026-08-01", 3800, "GBP")];
    expect(earlierCurrency(history)).toEqual({ currency: "EUR", until: "2026-07-31" });
  });

  it("says nothing within one currency, or when only the basis changed", () => {
    expect(earlierCurrency([point("2020-01-01", 4000, "EUR"), point("2024-01-01", 4500, "EUR")])).toBeNull();
    expect(earlierCurrency([point("2020-01-01", 30, "EUR", { basis: "HOUR" }), point("2024-01-01", 4500, "EUR")])).toBeNull();
    expect(earlierCurrency([])).toBeNull();
  });

  it("ignores a scheduled change: the line is about what was paid", () => {
    expect(earlierCurrency([point("2020-01-01", 4000, "EUR"), point("2027-04-01", 3000, "GBP", { scheduled: true })])).toBeNull();
  });
});

describe("an extra's amount field (SD9, 2026-12-03)", () => {
  it("shows the salary's currency and offers no other", () => {
    render(<MoneyInput amount="120" onAmountChange={jest.fn()} currency="EUR" currencyLabel="Currency" />);
    expect(screen.getByLabelText("Currency")).toHaveTextContent("EUR");
    expect(screen.queryByRole("button", { name: "Currency" })).not.toBeInTheDocument();
  });
});
