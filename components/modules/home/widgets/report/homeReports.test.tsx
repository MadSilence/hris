import { act, renderHook } from "@testing-library/react";
import { useHomeReports } from "./homeReports";

const mockMutate = jest.fn();
let mockBalances: { data?: unknown[]; isLoading: boolean; failureCount: number };
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock("@/components/auth/useAccess", () => ({ useAccess: () => ({ access: null }) }));
jest.mock("@/models/access", () => ({ ...jest.requireActual("@/models/access"), canAccess: () => true }));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({ useCurrentUser: () => ({ userId: "me" }) }));
jest.mock("@/components/modules/userSettings/hooks", () => ({ useUserSettings: () => ({ data: { homeLayout: null } }) }));
jest.mock("@/components/modules/timeOff/balances/hooks/useEmployeeTimeOffBalancesByUser", () => ({
  useEmployeeTimeOffBalancesByUser: () => mockBalances,
}));
jest.mock("@/components/hooks/useSaveUserSettings", () => ({ useSaveUserSettings: () => ({ mutate: mockMutate, isPending: false }) }));
jest.mock("./ReportWidget", () => ({ ReportWidget: () => null }));
jest.mock("jose", () => ({ decodeJwt: () => ({}) }));

const savedIds = () => {
  const { result } = renderHook(() => useHomeReports());
  act(() => result.current.add("r1", "M"));
  return (mockMutate.mock.calls[0][0].homeLayout as { id: string; hidden: boolean }[]).filter((p) => !p.hidden).map((p) => p.id);
};

describe("putting a report on Home", () => {
  beforeEach(() => mockMutate.mockClear());

  it("saves no place for the next time off of somebody without a policy", () => {
    mockBalances = { data: [], isLoading: false, failureCount: 0 };
    expect(savedIds()).toContain("report-r1");
    expect(savedIds()).not.toContain("next-time-off");
  });

  it("keeps it for somebody who has one", () => {
    mockBalances = { data: [{}], isLoading: false, failureCount: 0 };
    expect(savedIds()).toContain("next-time-off");
  });

  it("waits until it is known", () => {
    mockBalances = { isLoading: true, failureCount: 0 };
    expect(renderHook(() => useHomeReports()).result.current.ready).toBe(false);
  });
});
