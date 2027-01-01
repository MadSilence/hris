import { act, fireEvent, render, screen } from "@testing-library/react";
import type { SalaryBasis, SalaryExtraDTO, SalaryHistoryPointDTO, SalaryRowDTO } from "@/models/salary";
import { partialMock } from "@/test/types";
import { resetAmountsHidden, setAmountsHidden } from "../hideAmounts/HideAmounts";
import { ExtraDialog } from "./ExtraDialog";

const mockUpdate = jest.fn().mockResolvedValue({});
const mockCreate = jest.fn().mockResolvedValue({});
jest.mock("../hooks/useSalaryQueries", () => ({
  useCreateSalaryExtra: () => ({ mutateAsync: mockCreate, isPending: false }),
  useUpdateSalaryExtra: () => ({ mutateAsync: mockUpdate, isPending: false }),
}));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn() }));
jest.mock("@/components/hooks/useCompanyToday", () => ({ useCompanyToday: () => "2026-12-12" }));
jest.mock("@/components/ui/DatePicker", () => ({
  DatePicker: ({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) => (
    <input id={id} value={value} onChange={(e) => onChange(e.target.value)} />
  ),
}));

const NOW = "2026-01-01";
const LATER = "2027-02-01";
const point = (effectiveFrom: string, basis: SalaryBasis): SalaryHistoryPointDTO => ({
  effectiveFrom, amount: basis === "MONTH" ? 4000 : 30, currency: "EUR", basis, kind: "START", percent: null, scheduled: effectiveFrom > "2026-12-12",
});
const show = (now: SalaryBasis | null, later: SalaryBasis, extra: SalaryExtraDTO | null = null) =>
  render(
    <ExtraDialog open onOpenChange={jest.fn()} userId="kate" firstName="Kate" extra={extra} defaultCurrency="EUR"
      current={now && partialMock<SalaryRowDTO>({ amount: 30, currency: "EUR", basis: now, effectiveFrom: NOW })}
      history={[...(now ? [point(NOW, now)] : []), point(LATER, later)]} />,
  );
const usePercent = () => screen.queryByRole("button", { name: "Use a percentage instead" });
const starting = (date: string) => fireEvent.change(screen.getByLabelText(/^From/), { target: { value: date } });
const type = (label: RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const refusal = () => screen.queryByText(/there is none on this date/);

beforeEach(() => {
  act(() => setAmountsHidden(false));
  mockCreate.mockClear();
  mockUpdate.mockClear();
});
afterEach(() => act(() => resetAmountsHidden()));

it.each<[string, SalaryBasis | null]>([["paid by the hour now", "HOUR"], ["with no salary yet", null]])(
  "offers a percentage from the day a monthly salary starts, to a person %s",
  (_who, now) => {
    show(now, "MONTH");
    expect(usePercent()).not.toBeInTheDocument();
    starting(LATER);
    expect(usePercent()).toBeInTheDocument();
  },
);

it("keeps a typed percentage and says what is wrong when the date moves past the monthly salary", () => {
  show("MONTH", "HOUR");
  type(/^What/, "Lunch");
  fireEvent.click(usePercent()!);
  type(/^Amount/, "10");
  expect(refusal()).not.toBeInTheDocument();
  starting(LATER);
  expect(refusal()).toBeInTheDocument();
  expect(screen.getByLabelText(/^Amount/)).toHaveValue("10");
  fireEvent.click(screen.getByRole("button", { name: "Add" }));
  expect(mockCreate).not.toHaveBeenCalled();
});

it("lets the words of an old percentage change after pay went hourly, and not its size", async () => {
  show("HOUR", "HOUR", partialMock<SalaryExtraDTO>({
    id: "x1", version: 2, name: "Lunch", detail: null, frequency: "MONTH", amount: null, percent: 10, percentOf: "YEARLY", from: "2025-06-01", until: null,
  }));
  expect(refusal()).not.toBeInTheDocument();
  type(/^What/, "Meals");
  await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Save" })));
  expect(mockUpdate).toHaveBeenCalledWith(expect.objectContaining({ name: "Meals", percent: 10 }));
  type(/^Amount/, "12");
  expect(refusal()).toBeInTheDocument();
});
