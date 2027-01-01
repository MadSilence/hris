import { fireEvent, render, screen } from "@testing-library/react";
import { ChangeSalaryDialog } from "./ChangeSalaryDialog";
import type { SalaryRowDTO } from "@/models/salary";
import { partialMock } from "@/test/types";
import { onDay } from "@/test/onDay";

onDay("2026-12-07");

const mockCreate = jest.fn();
jest.mock("../hooks/useSalaryQueries", () => ({
  useCreateSalaryChange: () => ({ mutateAsync: mockCreate, isPending: false }),
  useUpdateSalaryChange: () => ({ mutateAsync: jest.fn(), isPending: false }),
  useUpdateSalaryExtra: () => ({ mutateAsync: jest.fn(), isPending: false }),
  useDeleteSalaryExtra: () => ({ mutateAsync: jest.fn(), isPending: false }),
}));
jest.mock("../components/CurrencyMenu", () => ({
  CurrencyMenu: ({ renderField }: { renderField: (inside: React.ReactNode) => React.ReactNode }) => renderField(null),
}));
jest.mock("@/components/hooks/useCompanyToday", () => ({ useCompanyToday: () => "2026-12-10" }));

const current = partialMock<SalaryRowDTO>({ id: "s1", amount: 4200, currency: "EUR", basis: "MONTH", effectiveFrom: "2025-01-01" });

const open = () =>
  render(
    <ChangeSalaryDialog open onOpenChange={jest.fn()} userId="kate" firstName="Kate" mode={{ kind: "new" }} current={current}
      scheduled={[]} defaultCurrency="EUR" extras={[]} />,
  );

describe("Change salary", () => {
  it("starts on the current way of paying, and the amount's label follows the choice", () => {
    open();
    expect(screen.getByRole("radio", { name: "Month" })).toBeChecked();
    expect(screen.getByText("New monthly salary")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "Hour" }));
    expect(screen.queryByText("New monthly salary")).not.toBeInTheDocument();
  });

  it("says an hour beside an hourly amount, and compares neither as a raise nor as a new currency", () => {
    open();
    fireEvent.click(screen.getByRole("button", { name: "Show amounts" }));
    fireEvent.click(screen.getByRole("radio", { name: "Hour" }));
    fireEvent.change(screen.getAllByRole("textbox")[0], { target: { value: "24.35" } });
    expect(screen.getByText("€24.35 an hour")).toBeInTheDocument();
    expect(screen.queryByText("New currency")).not.toBeInTheDocument();
    expect(screen.queryByText(/%/)).not.toBeInTheDocument();
  });
});
