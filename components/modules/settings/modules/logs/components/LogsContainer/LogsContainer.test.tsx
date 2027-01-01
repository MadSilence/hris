import { act, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ActivityCatalog } from "@/models/activityLog";
import { resetDisplayPreferences, setDisplayPreferences } from "@/lib/date";
import { partialMock } from "@/test/types";

const mockLogs = jest.fn();
let mockAddress = "";
const catalog = partialMock<ActivityCatalog>({ modules: [{ code: "PEOPLE", label: "People" }], actions: [], verbs: [], entities: [] });
jest.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(mockAddress),
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
  usePathname: () => "/settings/admin/logs",
}));
jest.mock("@/components/modules/settings/modules/logs/hooks/useActivityLogs", () => ({ useActivityLogs: (filters: unknown) => mockLogs(filters) }));
jest.mock("@/components/modules/settings/modules/logs/hooks/useActivityCatalog", () => ({ useActivityCatalog: () => ({ data: catalog }) }));

import { LogsContainer } from "./LogsContainer";

const open = (address = "") => {
  mockAddress = address;
  return render(<QueryClientProvider client={new QueryClient()}><LogsContainer /></QueryClientProvider>);
};
const asked = () => mockLogs.mock.calls.at(-1)?.[0];
const exported = () => new URLSearchParams(screen.getByRole("link", { name: "Export" }).getAttribute("href")?.split("?")[1]);

describe("LogsContainer", () => {
  beforeEach(() => mockLogs.mockReset().mockReturnValue({ items: [], isLoading: false, isError: false }));

  it("asks for what its address asks for, and says what narrows the list", () => {
    open("module=PEOPLE&targetUserId=u1&search=desk");
    expect(mockLogs.mock.calls[0][0]).toEqual({ module: "PEOPLE", targetUserId: "u1", search: "desk", withoutLogins: "true" });
    expect(screen.getByText("Module: People")).toBeInTheDocument();
    expect(screen.getByText("Nothing found for “desk”")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Remove the filter: Module" }));
    expect(asked()).toEqual({ targetUserId: "u1", search: "desk", withoutLogins: "true" });
  });

  it("hides ordinary logins until they are asked for, in the file too", () => {
    open();
    expect(asked()).toEqual({ withoutLogins: "true" });
    expect(exported().get("withoutLogins")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "Show them" }));
    expect(asked()).toEqual({});
    expect(exported().get("withoutLogins")).toBeNull();
    expect(screen.getByText(/Logins and sessions are shown/)).toBeInTheDocument();
  });

  it("asks for the reader's own days, in the file too, and says the days picked", () => {
    setDisplayPreferences({ timeZone: "Pacific/Auckland", companyTimeZone: "Europe/Warsaw" });
    try {
      open("from=2026-12-05T00:00:00&to=2026-12-05T23:59:59");
      const day = { from: "2026-12-04T11:00:00.000Z", to: "2026-12-05T10:59:59.000Z" };
      expect(asked()).toEqual({ ...day, withoutLogins: "true" });
      expect(Object.fromEntries(exported())).toEqual({ ...day, withoutLogins: "true" });
      expect(screen.getByText(/^When: 5 Dec/)).toBeInTheDocument();
    } finally {
      resetDisplayPreferences();
    }
  });

  it("does not say logins are hidden when the filter asks for them", () => {
    open("action=LOGOUT");
    expect(asked()).toEqual({ action: "LOGOUT" });
    expect(screen.queryByText(/Logins and sessions/)).not.toBeInTheDocument();
  });

  it("clears the search and the filters of a list that found nothing", () => {
    jest.useFakeTimers();
    try {
      open("module=PEOPLE&search=desk");
      fireEvent.click(screen.getAllByRole("button", { name: "Clear all" }).at(-1)!);
      act(() => void jest.advanceTimersByTime(400));
      expect(asked()).toEqual({ withoutLogins: "true" });
      expect(screen.getByText("Nothing recorded yet")).toBeInTheDocument();
    } finally {
      jest.useRealTimers();
    }
  });

  it("keeps the page around a load that failed", () => {
    mockLogs.mockReturnValue({ items: [], isLoading: false, isError: true, error: new Error("x"), refetch: jest.fn() });
    open();
    expect(screen.getByText("We couldn’t load the log")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Search in the log" })).toBeInTheDocument();
  });
});
