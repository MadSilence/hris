import { act, fireEvent, render, screen } from "@testing-library/react";
import type { SalaryBasis, SalaryHistoryPointDTO, SalaryRowDTO } from "@/models/salary";
import { fallbackErrorMessage } from "@/lib/errors/errorMessages";
import { partialMock } from "@/test/types";
import { resetAmountsHidden, setAmountsHidden } from "../hideAmounts/HideAmounts";
import { ExtraDialog } from "./ExtraDialog";

const mockCreate = jest.fn();
jest.mock("../hooks/useSalaryQueries", () => ({
  useCreateSalaryExtra: () => ({ mutateAsync: mockCreate, isPending: false }),
  useUpdateSalaryExtra: () => ({ mutateAsync: jest.fn(), isPending: false }),
}));
jest.mock("@/components/hooks/useCompanyToday", () => ({ useCompanyToday: () => "2026-12-12" }));
jest.mock("@/components/ui/DatePicker", () => ({
  DatePicker: ({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) => (
    <input id={id} value={value} onChange={(e) => onChange(e.target.value)} />
  ),
}));

const point = (effectiveFrom: string, amount: number, currency: string, basis: SalaryBasis = "MONTH"): SalaryHistoryPointDTO => ({
  effectiveFrom, amount, currency, basis, kind: "RAISE", percent: null, scheduled: effectiveFrom > "2026-12-12",
});
const current = partialMock<SalaryRowDTO>({ amount: 4000, currency: "EUR", basis: "MONTH", effectiveFrom: "2026-01-01" });
const history = [point("2024-01-01", 9000, "PLN"), point("2026-01-01", 4000, "EUR"), point("2027-02-01", 3500, "GBP")];

const from = () => screen.getByLabelText(/^From/);
const starting = (date: string) => fireEvent.change(from(), { target: { value: date } });

beforeEach(() => {
  act(() => setAmountsHidden(false));
  render(<ExtraDialog open onOpenChange={jest.fn()} userId="kate" firstName="Kate" extra={null} current={current} history={history} defaultCurrency="USD" />);
});
afterEach(() => act(() => resetAmountsHidden()));

it("opens on the company's today", () => {
  expect(from()).toHaveValue("2026-12-12");
});

it("is paid in the currency of the salary in force on its start", () => {
  const currency = () => screen.getByLabelText("Currency").textContent;
  fireEvent.change(screen.getByLabelText(/^Amount/), { target: { value: "100" } });
  expect(currency()).toBe("EUR");
  starting("2027-01-31");
  expect(currency()).toBe("EUR");
  starting("2027-02-01");
  expect(currency()).toBe("GBP");
  expect(screen.getByText(/£1,200/)).toBeInTheDocument();
  starting("2025-06-01");
  expect(currency()).toBe("PLN");
  starting("2020-01-01");
  expect(currency()).toBe("EUR");
});

it("counts a percentage from the salary it starts with", () => {
  fireEvent.click(screen.getByRole("button", { name: /percent/i }));
  fireEvent.change(screen.getByLabelText(/^Amount/), { target: { value: "10" } });
  starting("2027-02-01");
  // 10% of 12 × £3,500, twelve times a year.
  expect(screen.getByText(/£50,400/)).toBeInTheDocument();
});

it("words a failure of the code for a person", async () => {
  mockCreate.mockRejectedValueOnce(new TypeError("x is undefined"));
  fireEvent.change(screen.getByLabelText(/^What/), { target: { value: "Lunch" } });
  fireEvent.change(screen.getByLabelText(/^Amount/), { target: { value: "100" } });
  fireEvent.click(screen.getByRole("button", { name: "Add" }));
  expect(await screen.findByText(fallbackErrorMessage())).toBeInTheDocument();
});
