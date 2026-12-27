import { fireEvent, render, screen } from "@testing-library/react";
import type { AutomationsWeek } from "@/models/home";
import { AutomationsWidget } from "./AutomationsWidget";

const quietWeek: AutomationsWeek = {
  days: Array.from({ length: 7 }, (_, i) => ({ date: `2026-12-0${i + 1}`, done: 0, failed: 0, skipped: 0 })),
  failedToday: [],
  failedTodayCount: 0,
  next: null,
};

let automations: { id: string }[] = [];
let agents: { id: string }[] = [];
let mockListFailed = false;
const mockRefetch = jest.fn();

jest.mock("@/components/modules/home/hooks", () => ({
  useAutomationsWeek: () => ({ isLoading: false, error: null, data: quietWeek, refetch: jest.fn() }),
}));
jest.mock("@/components/modules/automations/hooks", () => ({
  useAutomations: () => ({ isLoading: false, data: mockListFailed ? undefined : automations, error: mockListFailed ? new Error("down") : null, refetch: mockRefetch }),
}));
jest.mock("@/components/modules/assistant", () => ({ useAgents: () => ({ agents }) }));
jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: () => true }));
jest.mock("@/components/modules/automations/list", () => ({
  automationsHref: { list: "/automations", activity: () => "/automations?tab=activity" },
  NewAutomationDialog: () => null,
}));
jest.mock("@/components/modules/automations/runs", () => ({ useRunWords: () => ({ reason: () => null }) }));
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));

beforeEach(() => {
  mockListFailed = false;
  automations = [];
  agents = [];
});

describe("Home's agents and flows card on a week where nothing ran and nothing is due", () => {
  it("offers Create when there are none yet", () => {
    render(<AutomationsWidget size="M" />);

    expect(screen.getByText("No agents or flows yet")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Create" })).toBeInTheDocument();
  });

  it("says it did not load, not that there is nothing yet, when the list failed", () => {
    mockListFailed = true;
    render(<AutomationsWidget size="S" />);

    expect(screen.queryByText("No agents or flows yet")).not.toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("We couldn’t load agents and flowsNothing is lost.");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(mockRefetch).toHaveBeenCalled();
  });

  it("says nothing ran this week when some exist, without Create", () => {
    automations = [{ id: "a1" }];
    render(<AutomationsWidget size="M" />);

    expect(screen.getByText("Nothing ran this week")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Create" })).not.toBeInTheDocument();
  });

  it("counts the reader's agents as some", () => {
    agents = [{ id: "g1" }];
    render(<AutomationsWidget size="L" />);

    expect(screen.getByText("Nothing ran this week")).toBeInTheDocument();
  });
});
