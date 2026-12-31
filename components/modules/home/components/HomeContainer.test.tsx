import { fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { HomeContainer } from "./HomeContainer";
import { useAccess, useCanAccess } from "@/components/auth/useAccess";
import { BackendUnavailableError } from "@/components/clients/exceptions";
import { useUserSettings } from "@/components/modules/userSettings/hooks";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import type { EffectiveAccess, ResourceAccess, ResourceCode } from "@/models/access";
import type { HomeWidgetPlacement } from "@/models/home";
import type { UserSettingsDTO } from "@/api/modules/userSettings/dto";
import { partialMock } from "@/test/types";

// Saving a pin is a server action; these views never save one.
jest.mock("@/components/hooks/useSaveUserSettings", () => ({ useSaveUserSettings: () => ({ mutate: jest.fn(), isPending: false }) }));
jest.mock("@/components/modules/userSettings/actions", () => ({ updateUserSettingsAction: jest.fn() }));
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock("@/components/auth/useAccess", () => ({ useAccess: jest.fn(), useCanAccess: jest.fn() }));
jest.mock("@/components/modules/userSettings/hooks", () => ({ useUserSettings: jest.fn() }));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({ useCurrentUser: jest.fn() }));
jest.mock("@/components/modules/auth/hooks/useSignOut", () => ({ useSignOut: () => jest.fn() }));
jest.mock("@/components/modules/search/hooks", () => ({ useGlobalSearch: () => ({ groups: [], isLoading: false }) }));
const mockBalances = jest.fn();
jest.mock("@/components/modules/timeOff/balances/hooks/useEmployeeTimeOffBalancesByUser", () => ({
  useEmployeeTimeOffBalancesByUser: () => mockBalances(),
}));
let mockYears: number | null = null;
jest.mock("../hooks/useHomeMoments", () => ({
  useHomeMoments: () => ({ data: { yearsToday: mockYears, firstTimeOff: false, welcomeBack: null } }),
  useMomentSeen: () => ({ welcomedBack: jest.fn(), toldFirstTimeOff: jest.fn() }),
}));
jest.mock("@/components/modules/home/hooks", () => ({
  homeQueryKeys: { root: ["HOME"] },
}));
// The person's own process block reads its own query; its tests are beside it.
let mockProcessThrows = false;
jest.mock("./MyProcessBlock", () => ({
  MyProcessBlock: () => {
    if (mockProcessThrows) throw new Error("process block");
    return null;
  },
}));
jest.mock("./HomeRequestTimeOff", () => ({
  HomeRequestTimeOffProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  useRequestTimeOff: () => null,
}));

let mockFailing: string[] = [];
// A declaration, not a const: the mocks below are hoisted above everything else in the file.
function mockStub(name: string) {
  const Stub = ({ size }: { size: "S" | "M" | "L" }) => {
    const { WidgetError } = jest.requireActual<typeof import("./WidgetCard")>("./WidgetCard");
    return mockFailing.includes(name) || mockFailing.includes("*")
      ? <WidgetError size={size} message={`${name} failed`} onRetry={() => undefined} />
      : <div>{`${name} body ${size}`}</div>;
  };
  return Stub;
}
jest.mock("@/components/modules/home/widgets/WaitingOnYouWidget", () => ({ WaitingOnYouWidget: mockStub("Waiting on you") }));
jest.mock("@/components/modules/home/widgets/TimeOffWidget", () => ({ TimeOffWidget: mockStub("Time off") }));
jest.mock("@/components/modules/home/widgets/NextTimeOffWidget", () => ({ NextTimeOffWidget: mockStub("Next time off") }));
jest.mock("@/components/modules/home/widgets/MyTasksWidget", () => ({ MyTasksWidget: mockStub("My tasks") }));
jest.mock("@/components/modules/home/widgets/WhosOutWidget", () => ({ WhosOutWidget: mockStub("Who's out") }));
jest.mock("@/components/modules/home/widgets/ThisWeekWidget", () => ({ ThisWeekWidget: mockStub("This week") }));
jest.mock("@/components/modules/home/widgets/ProcessesWidget", () => ({ ProcessesWidget: mockStub("Processes") }));
jest.mock("@/components/modules/home/widgets/AutomationsWidget", () => ({ AutomationsWidget: mockStub("Automations") }));
jest.mock("@/components/modules/home/widgets/ToSignWidget", () => ({ ToSignWidget: mockStub("To sign") }));
let assistantShown = true;
jest.mock("@/components/modules/assistant", () => ({
  ...jest.requireActual("@/components/modules/assistant"),
  useAssistantShown: () => assistantShown,
}));
jest.mock("@/components/hooks/useWaitingOnMe", () => ({ useWaitingOnMe: () => ({ data: undefined }) }));

const accessWith = (permissions: Partial<Record<ResourceCode, ResourceAccess>>): EffectiveAccess => ({
  systemOwner: false, admin: false, permissions, fields: {}, moduleSummary: {}, accessHash: "h",
});

const EMPLOYEE = accessWith({
  "PEOPLE.PROFILE": { VIEW: ["COMPANY"] },
  "PEOPLE.CALENDAR": { VIEW: ["COMPANY"] },
  "PEOPLE.TIME_OFF": { VIEW: ["SELF"], EDIT: ["SELF"] },
});

const given = (access: EffectiveAccess | null, homeLayout: HomeWidgetPlacement[] = [], homeHeader: "COLOUR" | "LIGHT" = "COLOUR") => {
  jest.mocked(useAccess).mockReturnValue(partialMock<ReturnType<typeof useAccess>>({ access, loading: false }));
  jest.mocked(useCanAccess).mockReturnValue(true);
  jest.mocked(useUserSettings).mockReturnValue(partialMock<ReturnType<typeof useUserSettings>>({
    isLoading: false,
    isFetched: true,
    data: partialMock<UserSettingsDTO>({ companyTimeZone: "Europe/Warsaw", timeZone: null, homeLayout, homeHeader, homeSkipped: [] }),
  }));
};

beforeEach(() => {
  mockFailing = [];
  assistantShown = true;
  mockBalances.mockReturnValue({ isLoading: false, failureCount: 0, data: [{ id: "b1" }] });
  jest.mocked(useCurrentUser).mockReturnValue(partialMock<ReturnType<typeof useCurrentUser>>({
    userId: "me", user: partialMock({ firstName: "Anna", lastName: "Lee" }),
  }));
});

describe("HomeContainer", () => {
  it("leaves Next time off out for a person without a time off policy, and draws no grid until that is known", () => {
    given(EMPLOYEE);
    mockBalances.mockReturnValue({ isLoading: true, failureCount: 0, data: undefined });
    const { rerender } = render(<HomeContainer />);
    expect(screen.queryByText(/^Waiting on you body/)).not.toBeInTheDocument();

    mockBalances.mockReturnValue({ isLoading: false, failureCount: 0, data: [] });
    rerender(<HomeContainer />);
    expect(screen.getByText(/^Time off body/)).toBeInTheDocument();
    expect(screen.queryByText(/^Next time off body/)).not.toBeInTheDocument();
  });

  it("greets the reader by name, with My profile and the AI box", () => {
    given(EMPLOYEE);
    render(<HomeContainer />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^Good (morning|afternoon|evening), Anna$/);
    expect(screen.getByRole("button", { name: "My profile menu" })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Ask, search or tell noddo what to do" })).toBeInTheDocument();
  });

  it("says the years on the reader's work anniversary, in words up to ten", () => {
    given(EMPLOYEE);
    mockYears = 2;
    const { unmount } = render(<HomeContainer />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Two years with you, Anna");
    unmount();
    mockYears = 12;
    render(<HomeContainer />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("12 years with you, Anna");
    mockYears = null;
  });

  it("keeps only the search in the AI box where there is no assistant: no asking row, no question chips", () => {
    assistantShown = false;
    given(EMPLOYEE);
    render(<HomeContainer />);

    const box = screen.getByRole("combobox", { name: "Search people or what to do" });
    fireEvent.focus(box);
    fireEvent.change(box, { target: { value: "my tasks" } });
    expect(screen.getByRole("option", { name: "My tasks" })).toBeInTheDocument();
    expect(screen.queryByText(/Ask noddo/)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "My balance" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Send" })).not.toBeInTheDocument();
  });

  it("leaves the clock and the date out of the server's render, so it hydrates", () => {
    given(EMPLOYEE);
    expect(renderToString(<HomeContainer />)).toContain("Welcome");
  });

  it("starts an employee on their role's default, each widget at its size", () => {
    given(EMPLOYEE);
    render(<HomeContainer />);

    expect(screen.getByText("Time off body M")).toBeInTheDocument();
    expect(screen.getByText("Next time off body S")).toBeInTheDocument();
    expect(screen.getByText("My tasks body L")).toBeInTheDocument();
    expect(screen.getByText("This week body M")).toBeInTheDocument();
    // Everybody's, an employee's too.
    expect(screen.getByText("Waiting on you body L")).toBeInTheDocument();
    expect(screen.queryByText(/Processes body/)).not.toBeInTheDocument();
  });

  it("draws the person's own order and sizes", () => {
    given(EMPLOYEE, [
      { id: "whos-out", hidden: false, size: "S" },
      { id: "my-tasks", hidden: false, size: "M" },
      { id: "waiting-on-you", hidden: true },
      { id: "my-time-off", hidden: true },
      { id: "next-time-off", hidden: true },
      { id: "celebrations", hidden: true },
      { id: "to-sign", hidden: true },
    ]);
    render(<HomeContainer />);

    const bodies = screen.getAllByText(/ body /).map((el) => el.textContent);
    // Waiting on you cannot be removed: an arrangement saved while it could be keeps it, where it stood.
    expect(bodies).toEqual(["Who's out body S", "My tasks body M", "Waiting on you body L"]);
  });

  it("never empties: with every other widget removed, Waiting on you stays", () => {
    given(EMPLOYEE, ["waiting-on-you", "my-time-off", "next-time-off", "to-sign", "my-tasks", "whos-out", "celebrations"].map((id) => ({ id, hidden: true })));
    render(<HomeContainer />);

    expect(screen.queryByText("Your home is empty")).not.toBeInTheDocument();
    expect(screen.getAllByText(/ body /).map((el) => el.textContent)).toEqual(["Waiting on you body L"]);
  });

  it("opens Edit home from the end of the page, and Cancel with no changes closes it without asking", () => {
    given(EMPLOYEE);
    render(<HomeContainer />);

    fireEvent.click(screen.getByRole("button", { name: "Edit home" }));
    expect(screen.getByRole("complementary", { name: "Widgets" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("complementary", { name: "Widgets" })).not.toBeInTheDocument();
  });

  it("asks to save before dropping changes", () => {
    given(EMPLOYEE);
    render(<HomeContainer />);

    fireEvent.click(screen.getByRole("button", { name: "Edit home" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove Next time off" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByText("Save your changes?")).toBeInTheDocument();
  });

  it("keeps the widgets while failed settings are asked for again", () => {
    given(EMPLOYEE);
    jest.mocked(useUserSettings).mockReturnValue(partialMock<ReturnType<typeof useUserSettings>>({ isLoading: true, isFetched: true, data: undefined }));
    render(<HomeContainer />);

    expect(screen.getByText("Waiting on you body L")).toBeInTheDocument();
  });

  it("answers once when no widget loaded, and brings the widgets back on Try again", () => {
    mockFailing = ["*"];
    given(EMPLOYEE);
    jest.mocked(useAccess).mockReturnValue(partialMock<ReturnType<typeof useAccess>>({ access: EMPLOYEE, loading: false, refresh: jest.fn() }));
    jest.mocked(useUserSettings).mockReturnValue(partialMock<ReturnType<typeof useUserSettings>>({ isFetched: true, refetch: jest.fn() }));
    render(<HomeContainer />);

    expect(screen.getAllByRole("alert")).toHaveLength(1);
    expect(screen.getByText("We couldn’t load your home")).toBeInTheDocument();
    mockFailing = [];
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(screen.getByText("Waiting on you body L")).toBeInTheDocument();
  });

  it("keeps the widgets when the person's own process block breaks", () => {
    const silent = jest.spyOn(console, "error").mockImplementation(() => undefined);
    mockProcessThrows = true;
    mockFailing = [];
    given(EMPLOYEE);
    render(<HomeContainer />);

    expect(screen.getByText("Waiting on you body L")).toBeInTheDocument();
    mockProcessThrows = false;
    silent.mockRestore();
  });

  it("leaves one failed widget its own card", () => {
    mockFailing = ["My tasks"];
    given(EMPLOYEE);
    render(<HomeContainer />);

    expect(screen.getByRole("alert")).toHaveTextContent("My tasks failedNothing is lost. Try again in a moment.");
    expect(screen.queryByText("We couldn’t load your home")).not.toBeInTheDocument();
  });

  it("says it did not load when the permissions could not be read, and asks again", () => {
    given(null);
    const refresh = jest.fn();
    const refetch = jest.fn();
    jest.mocked(useAccess).mockReturnValue(partialMock<ReturnType<typeof useAccess>>({
      access: null, loading: false, unavailable: true, error: new BackendUnavailableError(), refresh,
    }));
    jest.mocked(useUserSettings).mockReturnValue(partialMock<ReturnType<typeof useUserSettings>>({ isLoading: false, isFetched: true, refetch }));
    render(<HomeContainer />);

    expect(screen.getByRole("alert")).toHaveTextContent("We couldn’t load your home");
    expect(screen.queryByText(/ body /)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(refresh).toHaveBeenCalled();
    expect(refetch).toHaveBeenCalled();
  });
});
