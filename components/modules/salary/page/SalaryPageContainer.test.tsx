import { act, render, screen } from "@testing-library/react";
import type { SalariesRowDTO } from "@/models/salary";
import { partialMock } from "@/test/types";
import { resetAmountsHidden, setAmountsHidden } from "../hideAmounts/HideAmounts";
import { SalaryPageContainer } from "./SalaryPageContainer";
import { onDay } from "@/test/onDay";

onDay("2026-12-07");

const person = partialMock<SalariesRowDTO["person"]>({ id: "kate", fullName: "Kate Wilson", firstName: "Kate", lastName: "Wilson" });
const row = (basis: "MONTH" | "HOUR", amount: number, next: SalariesRowDTO["next"], id: string): SalariesRowDTO => ({
  person: { ...person, id }, current: { amount, currency: "EUR", basis, effectiveFrom: "2026-01-01" }, lastChange: null, since: null, next,
});
const mockRows = [
  row("HOUR", 30, { amount: 4000, currency: "EUR", basis: "MONTH", effectiveFrom: "2027-02-01" }, "a"),
  row("MONTH", 5000, { amount: 31.5, currency: "EUR", basis: "HOUR", effectiveFrom: "2027-02-01" }, "b"),
];
jest.mock("../hooks/useSalaryPage", () => ({
  usePayPeriodReport: () => ({ data: undefined, isLoading: true, error: null }),
  useSalariesReport: () => ({ data: { currencies: [], rows: mockRows, totals: [] }, isLoading: false, error: null }),
}));
jest.mock("./useSalaryPageView", () => ({
  useSalaryPageView: () => ({
    view: { tab: "SALARIES", period: null, query: "", filters: [], currency: null, grouping: null, unit: "YEAR" },
  }),
}));
jest.mock("@/components/hooks/useUserFields", () => ({ useUserFields: () => ({ data: [], isLoading: false }) }));
jest.mock("@/components/audience/FilterPopover", () => ({ FilterPopover: () => null }));
jest.mock("../payPeriods/PayPeriodsDialog", () => ({ AmountText: () => null, PayPeriodsDialog: () => null }));

afterEach(() => act(() => resetAmountsHidden()));

it("writes the next change in its own basis: a month's times twelve in a year, an hour's rate as it is", () => {
  act(() => setAmountsHidden(false));
  render(<SalaryPageContainer />);
  expect(screen.getByText(/€48,000.*1 Feb 2027/)).toBeInTheDocument();
  expect(screen.getByText(/€31\.50.*1 Feb 2027/)).toBeInTheDocument();
});
