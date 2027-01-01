import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { CompanyOvertime, OvertimeTerms } from "@/models/salary";
import { OvertimeRulePage } from "./OvertimeRulePage";

const none = { payKind: null, payValue: null, timeOffRatio: null, leaveTypeId: null, leaveTypeName: null };
const paid: OvertimeTerms = { ...none, eligible: true, paidAs: "MONEY", payKind: "RATE", payValue: 1.5 };

let mockCanEdit = true;
let mockRule: CompanyOvertime;
const mockUpdate = jest.fn().mockResolvedValue({});

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }), usePathname: () => "/settings/time/overtime" }));
jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: () => mockCanEdit }));
jest.mock("@/components/modules/salary/hooks", () => ({
  useCompanyOvertime: () => ({ data: mockRule }),
  useUpdateCompanyOvertime: () => ({ mutateAsync: mockUpdate, isPending: false, error: null }),
}));
jest.mock("@/components/modules/timeOff/data/useLeaveTypes", () => ({
  useLeaveTypes: () => ({
    data: [
      { id: "annual", name: "Annual leave", status: "ACTIVE" },
      { id: "old", name: "Old leave", status: "ARCHIVED" },
    ],
  }),
}));

beforeEach(() => {
  mockUpdate.mockClear();
  mockCanEdit = true;
  mockRule = { terms: paid, earliestFrom: null, planned: null, version: "v1" };
});

const save = () => userEvent.click(screen.getByRole("button", { name: "Save" }));

it("shows nothing else once overtime is off, and saves it as not paid", async () => {
  render(<OvertimeRulePage />);
  await userEvent.click(screen.getByRole("switch", { name: "People can work overtime" }));
  expect(screen.queryByText("Given back as")).not.toBeInTheDocument();
  await save();
  await waitFor(() => expect(mockUpdate).toHaveBeenCalledWith({
    terms: expect.objectContaining({ eligible: false, paidAs: "NOT_PAID", payValue: null }), from: null, version: "v1",
  }));
});

it("asks for the amount and the time off type before it saves", async () => {
  render(<OvertimeRulePage />);
  await userEvent.click(screen.getByRole("radio", { name: "Time off" }));
  await userEvent.type(screen.getByLabelText("An hour of overtime gives"), "1.5");
  await save();
  expect(mockUpdate).not.toHaveBeenCalled();
  expect(screen.getByText("Pick the time off type the hours are added to.")).toBeInTheDocument();
});

it("offers no archived time off type", async () => {
  render(<OvertimeRulePage />);
  await userEvent.click(screen.getByRole("radio", { name: "Time off" }));
  await userEvent.click(document.getElementById("overtime-type")!);
  expect(await screen.findByRole("option", { name: "Annual leave" })).toBeInTheDocument();
  expect(screen.queryByRole("option", { name: "Old leave" })).not.toBeInTheDocument();
});

it("reads a percentage as the multiple it is", () => {
  mockRule = { ...mockRule, terms: { ...paid, payKind: "PERCENT", payValue: 150 } };
  render(<OvertimeRulePage />);
  expect(screen.getByLabelText("An hour of overtime pays")).toHaveValue("1.5");
  expect(screen.getByRole("radio", { name: "Multiplier" })).toBeChecked();
});

it("edits a change already planned, on the day it starts", async () => {
  mockRule = { terms: paid, earliestFrom: "2027-01-01", planned: { from: "2027-03-01", terms: { ...paid, payValue: 2 }, ofCompany: true }, version: "v1" };
  render(<OvertimeRulePage />);
  const value = screen.getByLabelText("An hour of overtime pays");
  expect(value).toHaveValue("2");
  await userEvent.clear(value);
  await userEvent.type(value, "3");
  await save();
  await waitFor(() => expect(mockUpdate).toHaveBeenCalledWith(expect.objectContaining({ from: "2027-03-01" })));
});

it("keeps what was typed when a colleague saved first, and says so", async () => {
  mockUpdate.mockRejectedValueOnce(Object.assign(new Error("Somebody else changed this"), { code: "E00409" }));
  const { rerender } = render(<OvertimeRulePage />);
  const value = screen.getByLabelText("An hour of overtime pays");
  await userEvent.clear(value);
  await userEvent.type(value, "3");
  mockRule = { ...mockRule, terms: { ...paid, payValue: 2 }, version: "v2" };
  rerender(<OvertimeRulePage />);
  await save();
  expect(mockUpdate).toHaveBeenLastCalledWith(expect.objectContaining({ version: "v1" }));

  expect(await screen.findByText(/Somebody else|saved this|changed this/i)).toBeInTheDocument();
  expect(screen.getByLabelText("An hour of overtime pays")).toHaveValue("3");
  await save();
  await waitFor(() => expect(mockUpdate).toHaveBeenLastCalledWith(expect.objectContaining({ version: "v2" })));
});

it("reads as text without the right to change it", () => {
  mockCanEdit = false;
  render(<OvertimeRulePage />);
  expect(screen.getByText("Paid: 1.5 × the hourly rate")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Save" })).not.toBeInTheDocument();
});
