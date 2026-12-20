import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { partialMock } from "@/test/types";
import type { EmployeeTimeOffBalance, TimeOffPolicy } from "@/models/timeOff";
import { BalanceHistoryDialog } from "./BalanceHistoryDialog";

const mockList = jest.fn();
const mockAdjust = jest.fn();
jest.mock(
  "@/components/modules/settings/modules/time/timeOff/employeeTimeOffBalances/services/employeeTimeOffBalancesService",
  () => ({ employeeTimeOffBalancesService: { listTransactions: (id: string) => mockList(id) } }),
);
jest.mock("@/components/modules/settings/modules/time/timeOff/employeeTimeOffBalances/hooks/useAdjustEmployeeTimeOffBalance", () => ({
  useAdjustEmployeeTimeOffBalance: () => ({ mutateAsync: mockAdjust, isPending: false }),
}));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn() }));

const balance = (id: string, year: number) =>
  partialMock<EmployeeTimeOffBalance>({
    id,
    policyId: "p1",
    year,
    periodStart: `${year}-01-01`,
    periodEnd: `${year}-12-31`,
    currentBalance: 20,
    carriedOverBalance: 0,
  });
const current = balance("b26", 2026);

const open = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <BalanceHistoryDialog
        userId="u1"
        policy={partialMock<TimeOffPolicy>({ id: "p1", name: "Annual leave", unlimitedQuota: false })}
        balances={[current, balance("b25", 2025)]}
        current={current}
        requests={[]}
        canAdjust
        firstName={null}
        onClose={jest.fn()}
      />
    </QueryClientProvider>,
  );

beforeEach(() => {
  mockList.mockResolvedValue([]);
  mockAdjust.mockResolvedValue({});
});

describe("BalanceHistoryDialog", () => {
  it("says the history did not load, not that nothing was taken, and asks again", async () => {
    mockList.mockImplementation((id: string) => (id === "b25" ? Promise.reject(new Error("down")) : Promise.resolve([])));
    open();
    expect(await screen.findByRole("alert")).toHaveTextContent("This didn't load");
    expect(screen.queryByText("Nothing taken yet")).not.toBeInTheDocument();

    mockList.mockResolvedValue([]);
    fireEvent.click(screen.getByRole("button", { name: /try again/i }));
    expect(await screen.findByText("Nothing taken yet")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("saves an adjustment on Enter", async () => {
    const user = userEvent.setup();
    open();
    await user.click(screen.getByRole("button", { name: "Adjust balance" }));
    await user.type(document.querySelector<HTMLInputElement>("#adjust-days")!, "2");
    await user.type(screen.getByLabelText("Reason"), "Overtime{Enter}");
    await waitFor(() => expect(mockAdjust).toHaveBeenCalledTimes(1));
    expect(mockAdjust.mock.calls[0][0]).toMatchObject({ balanceId: "b26", adjustmentAmount: 2, reason: "Overtime" });
  });
});
