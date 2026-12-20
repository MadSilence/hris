import { fireEvent, render, screen } from "@testing-library/react";
import { partialMock } from "@/test/types";
import { useEmployeeTimeOffBalancesByUser } from "@/components/modules/settings/modules/time/timeOff/employeeTimeOffBalances/hooks/useEmployeeTimeOffBalancesByUser";
import { UserTimeOffCalendar } from "./UserTimeOffCalendar";

let mockGranted: string[] = [];
let mockMe = "ruta";
let mockLink: string | null = null;
const mockMonth = jest.fn();

jest.mock("next/navigation", () => ({ useSearchParams: () => ({ get: () => mockLink }) }));
jest.mock("@/components/auth/useAccess", () => ({
  useCanAccess: (resource: string, action: string) => mockGranted.includes(`${resource}:${action}`),
}));
jest.mock("@/components/auth/PermissionGate", () => ({ PermissionGate: () => null }));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({ useCurrentUser: () => ({ userId: mockMe }) }));
jest.mock("@/components/providers/CompanyDataProvider/CompanyDataProvider", () => ({ useCompanyData: () => ({ company: undefined }) }));
jest.mock("@/components/hooks/useUser/useUser", () => ({ useUser: () => ({ data: undefined }) }));
jest.mock(
  "@/components/modules/settings/modules/time/timeOff/employeeTimeOffBalances/hooks/useEmployeeTimeOffBalancesByUser",
  () => ({ useEmployeeTimeOffBalancesByUser: jest.fn() }),
);
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffPolicies/hooks/useTimeOffPolicies", () => ({
  useTimeOffPolicies: () => ({ data: [], isLoading: false }),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffRequests/hooks/useTimeOffRequestsByUser", () => ({
  useTimeOffRequestsByUser: () => ({ data: [], error: null }),
}));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffRequests/hooks/useTimeOffRequestsAwaitingMe", () => ({
  useTimeOffRequestsAwaitingMe: () => ({ data: [] }),
}));
jest.mock("@/components/modules/calendar/hooks/useUserPublicHolidays", () => ({ useUserPublicHolidays: () => ({ data: [], error: null }) }));
jest.mock("@/components/modules/timeOff", () => ({ DeclineLeaveDialog: () => null, LeaveRequestDialog: () => null }));
jest.mock("./RequestTimeOffModal", () => ({ RequestTimeOffModal: () => <div>request window</div> }));
jest.mock("./AssignTimeOffPolicyModal", () => ({ AssignTimeOffPolicyModal: () => null }));
jest.mock("./BalanceHistoryDialog", () => ({ BalanceHistoryDialog: () => null }));
jest.mock("./AllRequestsDialog", () => ({ AllRequestsDialog: () => null }));
jest.mock("./TimeOffSidePanel", () => ({ TimeOffSidePanel: () => null }));
jest.mock("./TimeOffMonth", () => ({
  TimeOffMonth: (props: { onPick?: unknown }) => {
    mockMonth(props);
    return null;
  },
}));

type Balances = ReturnType<typeof useEmployeeTimeOffBalancesByUser>;
const balances = (over: Partial<Balances>) =>
  jest
    .mocked(useEmployeeTimeOffBalancesByUser)
    .mockReturnValue(partialMock<Balances>({ isLoading: false, error: null, refetch: jest.fn(), ...over } as Partial<Balances>));
const loaded = () => balances({ data: [partialMock({ id: "b1", policyId: "p1" })] });
const button = () => screen.queryByRole("button", { name: "Request time off" });
const picksDays = () => Boolean(mockMonth.mock.lastCall?.[0].onPick);

beforeEach(() => {
  mockGranted = ["PEOPLE.TIME_OFF:EDIT"];
  mockMe = "ruta";
  mockLink = null;
});

describe("UserTimeOffCalendar — requesting time off", () => {
  it("opens the window once the balances are here", () => {
    loaded();
    render(<UserTimeOffCalendar userId="ruta" />);
    expect(picksDays()).toBe(true);
    fireEvent.click(button()!);
    expect(screen.getByText("request window")).toBeInTheDocument();
  });

  it("holds the button's place instead of offering one that does nothing while the balances load", () => {
    balances({ data: undefined, isLoading: true });
    const { container } = render(<UserTimeOffCalendar userId="ruta" />);
    expect(button()).toBeNull();
    expect(container.querySelector('[data-slot="skeleton"]')).not.toBeNull();
  });

  it("leaves the failed balances' retry as the only way on", () => {
    balances({ data: undefined, error: new Error("down") });
    render(<UserTimeOffCalendar userId="ruta" />);
    expect(button()).toBeNull();
    expect(screen.getByRole("button", { name: /try again/i })).toBeInTheDocument();
  });

  it("offers nothing on one's own profile without the right, not even from a link", () => {
    mockGranted = [];
    mockLink = "1";
    loaded();
    render(<UserTimeOffCalendar userId="ruta" />);
    expect(button()).toBeNull();
    expect(picksDays()).toBe(false);
    expect(screen.queryByText("request window")).toBeNull();
  });

  it("asks for the right to file for others on a colleague's profile", () => {
    mockMe = "hr";
    loaded();
    const { unmount } = render(<UserTimeOffCalendar userId="ruta" />);
    expect(button()).toBeNull();
    unmount();

    mockGranted = ["PEOPLE.TIME_OFF_POLICIES:EDIT"];
    render(<UserTimeOffCalendar userId="ruta" />);
    expect(button()).toBeInTheDocument();
  });
});
