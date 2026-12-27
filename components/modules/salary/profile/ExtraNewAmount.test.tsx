import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { SalaryExtraDTO, SalaryRowDTO } from "@/models/salary";
import { partialMock } from "@/test/types";
import { resetAmountsHidden, setAmountsHidden } from "../hideAmounts/HideAmounts";
import { ExtraDialog } from "./ExtraDialog";

const mockUpdate = jest.fn();
jest.mock("../hooks/useSalaryQueries", () => ({
  useCreateSalaryExtra: () => ({ mutateAsync: jest.fn(), isPending: false }),
  useUpdateSalaryExtra: () => ({ mutateAsync: mockUpdate, isPending: false }),
}));
jest.mock("@/components/hooks/useCompanyToday", () => ({ useCompanyToday: () => "2026-12-12" }));
jest.mock("@/components/ui/DatePicker", () => ({
  DatePicker: ({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) => (
    <input id={id} value={value} onChange={(e) => onChange(e.target.value)} />
  ),
}));

const extra: SalaryExtraDTO = {
  id: "x", name: "Phone", detail: null, kind: "ALLOWANCE", frequency: "MONTH", amount: 40, currency: "EUR", percent: null, percentOf: null,
  from: "2026-01-01", until: null, yearly: null, lastPaid: null, paid: true, version: 2,
};
const open = (over: Partial<SalaryExtraDTO> = {}) => render(
  <ExtraDialog open onOpenChange={jest.fn()} userId="kate" firstName="Kate" extra={{ ...extra, ...over }}
    current={partialMock<SalaryRowDTO>({ amount: 4000, currency: "EUR", basis: "MONTH", effectiveFrom: "2026-01-01" })} history={[]} defaultCurrency="EUR" />);
const applies = () => screen.queryByLabelText(/^The new amount applies from/);
const amount = (value: string) => fireEvent.change(screen.getByLabelText(/^Amount/), { target: { value } });

beforeEach(() => act(() => setAmountsHidden(false)));
afterEach(() => act(() => resetAmountsHidden()));

it("asks from which day a new amount applies, and sends that day", async () => {
  mockUpdate.mockResolvedValue({});
  open();
  expect(applies()).not.toBeInTheDocument();
  amount("60");
  expect(applies()).toHaveValue("2026-12-12");
  fireEvent.change(applies()!, { target: { value: "2027-02-01" } });
  expect(screen.getByText("€720 a year. Paid with Kate’s salary from February.")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(mockUpdate).toHaveBeenCalledWith(expect.objectContaining({ amount: 60, amountFrom: "2027-02-01" })));
});

it("does not ask for one that pays once or has not begun", () => {
  const { unmount } = open({ frequency: "ONCE" });
  amount("60");
  expect(applies()).not.toBeInTheDocument();
  unmount();
  open({ from: "2027-01-01" });
  amount("60");
  expect(applies()).not.toBeInTheDocument();
});
