import { render, screen } from "@testing-library/react";
import { PayPeriodStartDay } from "./PayPeriodStartDay";

let mockSettings: object = {};
jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: () => true }));
jest.mock("@/components/modules/attendance/hooks", () => ({ useInvalidateAttendance: () => jest.fn() }));
jest.mock("@/components/modules/settings/modules/general/companyProfile/hooks/useCompanySettings", () => ({
  useCompanySettings: () => ({ data: mockSettings, isLoading: false, error: null }),
  useUpdateCompanySettings: () => ({ isPending: false, mutateAsync: jest.fn() }),
}));

it("names the day a new first day takes effect, and says nothing when none waits", () => {
  mockSettings = { payPeriodStartDay: 15, payPeriodStartDayFrom: "2027-02-15" };
  const { rerender } = render(<PayPeriodStartDay />);
  expect(screen.getByText("Day 15 takes effect on 15 Feb 2027")).toBeInTheDocument();
  mockSettings = { payPeriodStartDay: 15, payPeriodStartDayFrom: null };
  rerender(<PayPeriodStartDay />);
  expect(screen.queryByText(/takes effect/)).toBeNull();
});
