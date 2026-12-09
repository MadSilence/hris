import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { AutomationsPage } from "./AutomationsPage";

// The card reads who is looking (the paused owner is told, not offered a take-over).
jest.mock("@/components/providers/CurrentUserProvider", () => ({
  useCurrentUser: () => ({ user: { id: "viewer" } }),
}));

const replace = jest.fn();
let search = "";
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn(), replace }),
  usePathname: () => "/automations",
  useSearchParams: () => new URLSearchParams(search),
}));

let canManage = true;
jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: () => canManage }));

const activityProps: Record<string, unknown>[] = [];
jest.mock("@/components/modules/automations/activity", () => ({
  isActivityChip: (value: string | null) => ["ALL", "FAILED", "WAITING", "NEXT_7_DAYS"].includes(value ?? ""),
  ActivityTab: (props: Record<string, unknown> & { onRunChange: (id: string | null) => void }) => {
    activityProps.push(props);
    return (
      <button type="button" onClick={() => props.onRunChange("r5")}>
        activity tab
      </button>
    );
  },
}));
jest.mock("./AutomationsListContainer", () => ({
  AutomationsListContainer: ({ scope }: { scope: string }) => <div>{scope} list</div>,
}));
jest.mock("./NewAutomationDialog", () => ({
  NewAutomationDialog: ({ open }: { open: boolean }) => (open ? <div>new automation dialog</div> : null),
  TemplatesTab: () => <div>templates tab</div>,
}));
jest.mock("@/components/modules/automations/hooks", () => ({
  useAutomations: () => ({ data: [{ id: "a", owner: { id: "viewer" } }, { id: "b", owner: { id: "other" } }] }),
}));
jest.mock("@/components/modules/assistant", () => ({ useAgents: () => ({ agents: [{ id: "g" }], store: null }) }));

beforeEach(() => {
  replace.mockReset();
  activityProps.length = 0;
  canManage = true;
  search = "";
});

describe("the Agents & flows page", () => {
  it("opens on Mine, counts each tab, and offers Create to a manager", () => {
    render(<AutomationsPage />);

    expect(screen.getByRole("heading", { name: "Agents & flows" })).toBeInTheDocument();
    expect(screen.getByText("mine list")).toBeInTheDocument();
    // Mine: the one flow the reader owns and their agent; Company: every flow.
    expect(screen.getByRole("tab", { name: "Mine 2" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Company 2" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Create" }));
    expect(screen.getByText("new automation dialog")).toBeInTheDocument();
  });

  it("reads Company and Templates from the address", () => {
    search = "tab=company";
    const { unmount } = render(<AutomationsPage />);
    expect(screen.getByText("company list")).toBeInTheDocument();
    unmount();

    search = "tab=templates";
    render(<AutomationsPage />);
    expect(screen.getByText("templates tab")).toBeInTheDocument();
  });

  it("tells a viewer they may only look: no Create, no Company", () => {
    canManage = false;
    search = "tab=company";
    render(<AutomationsPage />);

    expect(screen.getByText("You can view agents and flows, not change them")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Create" })).not.toBeInTheDocument();
    expect(screen.queryByRole("tab", { name: /Company/ })).not.toBeInTheDocument();
    expect(screen.getByText("mine list")).toBeInTheDocument();
  });

  it("reads Activity's deep link from the address", () => {
    search = "tab=activity&automation=a1&run=r1&chip=FAILED&why=1";
    render(<AutomationsPage />);

    expect(activityProps[0]).toEqual(
      expect.objectContaining({ automationId: "a1", runId: "r1", initialChip: "FAILED", openLatest: true }),
    );
    expect(screen.queryByRole("button", { name: "Create" })).not.toBeInTheDocument();
  });

  it("writes an opened run into the address, keeping the rest", () => {
    search = "tab=activity&automation=a1&why=1";
    render(<AutomationsPage />);

    fireEvent.click(screen.getByText("activity tab"));

    expect(replace).toHaveBeenCalledWith("/automations?tab=activity&automation=a1&run=r5", { scroll: false });
  });
});
