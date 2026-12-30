import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { partialMock } from "@/test/types";
import type { EmployeeTimeOffBalance, TimeOffPolicy } from "@/models/timeOff";
import { TimeOffBalanceTransactionType, type EmployeeTimeOffBalanceTransactionDTO } from "@/api/modules/timeOff/employeeTimeOffBalances/dto";
import { BalanceHistoryDialog } from "./BalanceHistoryDialog";

const mockList = jest.fn();
const mockAdjust = jest.fn();
jest.mock(
  "@/components/modules/timeOff/balances/services/employeeTimeOffBalancesService",
  () => ({ employeeTimeOffBalancesService: { listTransactions: (id: string) => mockList(id) } }),
);
jest.mock("@/components/modules/timeOff/balances/hooks/useAdjustEmployeeTimeOffBalance", () => ({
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

const open = (over: { firstName?: string; hiredOn?: string; lastDay?: string } = {}) =>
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
        {...over}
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
    expect(await screen.findByRole("alert")).toHaveTextContent("We couldn’t load this");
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

  it("warns that an adjustment goes below what the policy allows, and still saves it", async () => {
    const user = userEvent.setup();
    current.lowestAllowed = 0;
    open();
    await user.click(screen.getByRole("button", { name: "Adjust balance" }));
    await user.type(document.querySelector<HTMLInputElement>("#adjust-days")!, "22");
    await user.type(screen.getByLabelText("Reason"), "Correction");
    expect(screen.queryByText(/below what the policy allows/)).not.toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "Deduct" }));
    expect(screen.getByText("This goes 2 days below what the policy allows. You can still save it")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(mockAdjust).toHaveBeenCalledWith(expect.objectContaining({ adjustmentAmount: -22 })));
  });

  it("says what a switch to another policy took and brought", async () => {
    const line = (id: string, type: TimeOffBalanceTransactionType, amount: number, reason: string) =>
      partialMock<EmployeeTimeOffBalanceTransactionDTO>({ id, type, amount, reason, effectiveDate: "2026-07-01", createdByName: "Ada" });
    mockList.mockImplementation((id: string) => Promise.resolve(id !== "b26" ? [] : [
      line("t1", TimeOffBalanceTransactionType.Carryover, 12, "MOVED_IN"),
      line("t2", TimeOffBalanceTransactionType.Reversal, 3, "LEAVE_MOVED"),
      line("t3", TimeOffBalanceTransactionType.Adjustment, -15, "MOVED_OUT"),
    ]));
    open();
    expect(await screen.findByText("Brought from the previous policy")).toBeInTheDocument();
    expect(screen.getByText("Time off moved to the new policy")).toBeInTheDocument();
    expect(screen.getByText("Moved to the new policy")).toBeInTheDocument();
  });

  it("says what a part of a year's days is a part of, and from which day it is counted", async () => {
    mockList.mockImplementation((id: string) => Promise.resolve(id !== "b26" ? [] : [
      partialMock<EmployeeTimeOffBalanceTransactionDTO>({
        id: "t1", type: TimeOffBalanceTransactionType.Accrual, amount: 20, effectiveDate: "2026-03-15",
        reason: "YEARLY_ALLOWANCE", wholeAmount: 25, countedFrom: "2026-03-15",
      }),
      partialMock<EmployeeTimeOffBalanceTransactionDTO>({
        id: "t2", type: TimeOffBalanceTransactionType.Accrual, amount: 25, effectiveDate: "2026-04-15", reason: "YEARLY_ALLOWANCE",
      }),
    ]));
    open({ hiredOn: "2026-03-15" });
    expect(await screen.findByText(/^20 of 25 days, because you started on .*15 Mar/)).toBeInTheDocument();
    expect(screen.getAllByText("Allowance for 2026")).toHaveLength(2);
  });

  it.each([
    [{ hiredOn: "2020-01-01", firstName: "Emma" }, /^20 of 25 days, because Emma got this policy on .*15 Mar/],
    [{ firstName: "Emma" }, /^20 of 25 days, counted from .*15 Mar/],
  ])("names the reason only as far as the reader may see it", async (who, line) => {
    mockList.mockImplementation((id: string) => Promise.resolve(id !== "b26" ? [] : [
      partialMock<EmployeeTimeOffBalanceTransactionDTO>({
        id: "t1", type: TimeOffBalanceTransactionType.Accrual, amount: 20, effectiveDate: "2026-03-15",
        reason: "YEARLY_ALLOWANCE", wholeAmount: 25, countedFrom: "2026-03-15",
      }),
    ]));
    open(who);
    expect(await screen.findByText(line)).toBeInTheDocument();
  });

  it("makes one line of a year's days and those that fall after the last day", async () => {
    mockList.mockImplementation((id: string) => Promise.resolve(id !== "b26" ? [] : [
      partialMock<EmployeeTimeOffBalanceTransactionDTO>({
        id: "t1", type: TimeOffBalanceTransactionType.Accrual, amount: 25, effectiveDate: "2026-01-01", reason: "YEARLY_ALLOWANCE",
      }),
      partialMock<EmployeeTimeOffBalanceTransactionDTO>({
        id: "t2", type: TimeOffBalanceTransactionType.Accrual, amount: -5, effectiveDate: "2026-01-01", reason: "LEAVING_SHARE",
      }),
    ]));
    open({ firstName: "Emma", lastDay: "2026-10-19" });
    expect(await screen.findByText(/^20 of 25 days, because Emma’s last day is .*19 Oct/)).toBeInTheDocument();
    expect(screen.queryByText("Days after the last working day")).not.toBeInTheDocument();
  });
});
