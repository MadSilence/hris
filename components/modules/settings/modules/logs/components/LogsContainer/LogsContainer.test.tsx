import { render } from "@testing-library/react";

const mockLogs = jest.fn();
let mockAddress = "";
jest.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(mockAddress),
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
  usePathname: () => "/settings/admin/logs",
}));
jest.mock("@/components/modules/settings/modules/logs/hooks/useActivityLogs", () => ({ useActivityLogs: (filters: unknown) => mockLogs(filters) }));
jest.mock("@/components/modules/settings/modules/logs/hooks/useActivityCatalog", () => ({ useActivityCatalog: () => ({ data: undefined }) }));
jest.mock("@/components/modules/settings/modules/logs/components/LogsTable/LogsTable", () => ({ LogsTable: () => null }));
jest.mock("@/components/modules/settings/modules/logs/components/LogsFilters/LogsFilters", () => ({ LogsFilters: () => null }));

import { LogsContainer } from "./LogsContainer";

describe("LogsContainer", () => {
  beforeEach(() => mockLogs.mockReset().mockReturnValue({ data: undefined, isLoading: true }));

  it("asks for what its address asks for", () => {
    mockAddress = "module=PEOPLE&targetUserId=u1&search=desk";
    render(<LogsContainer />);
    expect(mockLogs.mock.calls[0][0]).toEqual({ module: "PEOPLE", targetUserId: "u1", search: "desk" });
  });

  it("asks for everything without one", () => {
    mockAddress = "";
    render(<LogsContainer />);
    expect(mockLogs.mock.calls[0][0]).toEqual({});
  });
});
