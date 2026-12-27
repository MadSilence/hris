import { fireEvent, render, screen } from "@testing-library/react";
import { TimeOffPolicyStatus } from "@/models/timeOff";
import type { HomeWidgetSize } from "@/models/home";
import { TimeOffWidget } from "./TimeOffWidget";

const mockRights = new Set<string>();
const read = (data: unknown, error: unknown = null) => ({ data, error, isLoading: false, refetch: jest.fn() });
let mockPolicies = read([]);

jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: (_: string, action: string) => mockRights.has(action) }));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({ useCurrentUser: () => ({ userId: "me" }) }));
jest.mock("@/components/modules/firstRun/hooks", () => ({ useUserSettings: () => ({ data: { companyTimeZone: "Europe/Warsaw" } }) }));
jest.mock("@/components/modules/home/components/HomeRequestTimeOff", () => ({ useRequestTimeOff: () => null }));
jest.mock("@/components/modules/timeOff/lib/useLeaveRequestHref", () => ({ useLeaveRequestHref: () => () => "/r" }));
jest.mock("@/components/modules/calendar/components/UserTimeOffBalances/AssignTimeOffPolicyModal", () => ({
  AssignTimeOffPolicyModal: ({ userId }: { userId: string }) => <div role="dialog">assign to {userId}</div>,
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/employeeTimeOffBalances/hooks/useEmployeeTimeOffBalancesByUser", () => ({
  useEmployeeTimeOffBalancesByUser: () => ({ data: [], error: null, isLoading: false }),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffRequests/hooks/useTimeOffRequestsByUser", () => ({
  useTimeOffRequestsByUser: () => ({ data: [], error: null, isLoading: false }),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies", () => ({
  useTimeOffPolicies: () => mockPolicies,
}));

const ACTIVE = { id: "p1", name: "Annual leave", status: TimeOffPolicyStatus.Active };

const show = (rights: string[], policies: unknown[], size: HomeWidgetSize = "M") => {
  mockRights.clear();
  rights.forEach((right) => mockRights.add(right));
  mockPolicies = read(policies);
  render(<TimeOffWidget size={size} />);
};

describe("Time off on Home for a person without a policy", () => {
  it.each<HomeWidgetSize>(["S", "M", "L"])("leads whoever manages time off to setting it up (%s)", (size) => {
    show(["MANAGE", "EDIT"], [{ ...ACTIVE, status: TimeOffPolicyStatus.Draft }], size);
    expect(screen.getByText("Time off isn’t set up yet")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Set up time off" })).toHaveAttribute("href", "/settings/time/time-off");
  });

  it("lets whoever may assign give themself a policy", () => {
    show(["EDIT"], [ACTIVE]);
    fireEvent.click(screen.getByRole("button", { name: "Assign policy" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("assign to me");
  });

  it.each([[[]], [[ACTIVE]]])("only says so to everyone else", (policies) => {
    show([], policies, "S");
    expect(screen.getByText("No time off policy yet")).toBeInTheDocument();
    expect(screen.getByText("You’re not added to one yet")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("does not take a failed read of the policies for a company without any", () => {
    show(["MANAGE", "EDIT"], []);
    mockPolicies = read(undefined, new Error("down"));
    render(<TimeOffWidget size="M" />);
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });
});
