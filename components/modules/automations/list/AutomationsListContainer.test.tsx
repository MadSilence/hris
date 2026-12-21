import * as React from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import type { AutomationSummary } from "@/models/automations";
import { ActionStatus } from "@/components/models/ActionStatus";
import * as actions from "@/components/modules/automations/actions/automationActions";
import { showError, showSuccess } from "@/lib/errors/errorToast";
import { showUndoToast } from "@/lib/feedback/undoToast";
import { AutomationsListContainer } from "./AutomationsListContainer";
import { summary } from "./testSummary";

// The card reads who is looking (the paused owner is told, not offered a take-over).
jest.mock("@/components/providers/CurrentUserProvider", () => ({
  useCurrentUser: () => ({ user: { id: "viewer" } }),
}));

const push = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push, replace: jest.fn() }) }));

const ask = jest.fn();
jest.mock("@/components/modules/assistant", () => ({
  ...jest.requireActual("@/components/modules/assistant"),
  useAssistant: () => ({ ...jest.requireActual("@/components/modules/assistant").useAssistant(), ask }),
}));


jest.mock("@/components/modules/automations/actions/automationActions", () => ({
  duplicateAutomationAction: jest.fn(),
  archiveAutomationAction: jest.fn(),
  unarchiveAutomationAction: jest.fn(),
  deleteAutomationAction: jest.fn(),
  turnOffAutomationAction: jest.fn(),
  turnOnAutomationAction: jest.fn(),
  changeAutomationOwnerAction: jest.fn(),
  takeOverAutomationAction: jest.fn(),
}));

type Envelope = { status: string; data?: unknown; errorMessage?: string };
let list: AutomationSummary[] = [];
let archivedCount = 0;
let archivedList: AutomationSummary[] | null = null;
let listState: { isLoading: boolean; error: Error | null } = { isLoading: false, error: null };

jest.mock("@/components/modules/automations/hooks", () => ({
  useAutomations: (archived?: boolean) => ({ data: archived && archivedList ? archivedList : list, ...listState, refetch: jest.fn() }),
  useArchivedAutomationsCount: () => ({ data: archivedCount }),
  useAutomationMutation: <TInput,>(action: (input: TInput) => Promise<Envelope>) => {
    const run = async (input: TInput) => {
      const result = await action(input);
      if (result.status !== "SUCCESS") throw new Error(result.errorMessage);
      return result.data;
    };
    return {
      isPending: false,
      mutateAsync: run,
      mutate: (input: TInput, callbacks?: { onSuccess?: (data: unknown) => void; onError?: (error: unknown) => void }) =>
        run(input).then(
          (data) => callbacks?.onSuccess?.(data),
          (error) => callbacks?.onError?.(error),
        ),
    };
  },
}));

jest.mock("./seams", () => ({
  useAutomationWords: () => ({ triggerLine: () => "7 days before start date", stepTitle: () => "Email the new teammate" }),
}));

jest.mock("./dialogs/useOwnerCandidates", () => ({
  useOwnerCandidates: () => ({
    isLoading: false,
    data: [
      { id: "u1", name: "Ulia Tykoon", avatarUrl: null, detail: "Admin" },
      { id: "u2", name: "Jonas Petrauskas", avatarUrl: null, detail: "HR Partner · Vilnius" },
    ],
  }),
}));

jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn(), showError: jest.fn() }));
jest.mock("@/lib/feedback/undoToast", () => ({ showUndoToast: jest.fn() }));

// The menus render inline: what matters is which items a card offers and what they do.
jest.mock("@/components/desact/dropdown-menu", () => ({
  DropdownMenu: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DropdownMenuTrigger: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  DropdownMenuContent: ({ children }: { children: React.ReactNode }) => <div role="menu">{children}</div>,
  DropdownMenuItem: ({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) => (
    <button type="button" role="menuitem" onClick={onClick}>{children}</button>
  ),
  DropdownMenuSeparator: () => <hr />,
}));

// The Status menu renders its trigger and its options inline.
jest.mock("@/components/desact/choice-menu", () => ({
  ChoiceMenu: ({
    trigger,
    options,
    value,
    onChange,
  }: {
    trigger: React.ReactNode;
    options: { value: unknown; label: React.ReactNode }[];
    value: unknown;
    onChange: (value: unknown) => void;
  }) => (
    <div>
      {trigger}
      {options.map((option) => (
        <button
          key={String(option.value)}
          type="button"
          role="menuitemradio"
          aria-checked={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  ),
}));

const ok = (data: unknown = null): Envelope => ({ status: ActionStatus.SUCCESS, data });
const mocked = <T extends (...args: never[]) => unknown>(fn: T) => fn as unknown as jest.Mock;

const cardOf = (name: string) => screen.getByRole("link", { name }).closest("article") as HTMLElement;
const menuOf = (name: string) =>
  within(cardOf(name))
    .queryAllByRole("menuitem")
    .map((item) => item.textContent);

const renderList = (canManage = true) => {
  const onOpenNew = jest.fn();
  render(<AutomationsListContainer canManage={canManage} onOpenNew={onOpenNew} />);
  return { onOpenNew };
};

beforeEach(() => {
  push.mockReset();
  ask.mockReset();
  archivedCount = 0;
  archivedList = null;
  listState = { isLoading: false, error: null };
  list = [
    summary({ id: "a1", name: "New hire: first week", status: "ACTIVE", runs: 312, lastRun: { runId: null, at: "2026-03-01", failed: false } }),
    summary({
      id: "a2",
      name: "Probation review reminder",
      status: "PAUSED",
      owner: { id: "u9", name: "Marta Nowak" },
      pause: { reason: "OWNER_LEFT", by: null, at: null, detail: null, stepId: null },
      waiting: 3,
    }),
    summary({ id: "a3", name: "Sick day notice", status: "DRAFT", updatedAt: "2026-12-09T10:00:00" }),
    summary({ id: "a4", name: "Equipment return", status: "ACTIVE", runs: 27, lastRun: { runId: "r9", at: "2026-11-04", failed: true } }),
    summary({
      id: "a5",
      name: "Expiring vacation days",
      status: "PAUSED",
      pause: { reason: "TARGET_GONE", by: null, at: null, detail: null, stepId: "s4" },
    }),
  ];
});

describe("the cards", () => {
  it("show each status with its words and menu", () => {
    renderList();

    expect(within(cardOf("New hire: first week")).getByText("Active")).toBeInTheDocument();
    expect(within(cardOf("New hire: first week")).getByText("Last run")).toBeInTheDocument();
    expect(within(cardOf("New hire: first week")).getByText("312 runs")).toBeInTheDocument();
    expect(menuOf("New hire: first week")).toEqual(["Edit", "Duplicate", "Pause", "History", "Change owner", "Archive"]);

    const paused = cardOf("Probation review reminder");
    expect(within(paused).getAllByText("Paused")).toHaveLength(2);
    expect(within(paused).getByText("Marta Nowak left the company, so it can’t run.")).toBeInTheDocument();
    expect(menuOf("Probation review reminder")).toContain("Turn on");

    // Draft once: the chip says it, the last-edited line does not repeat it.
    expect(within(cardOf("Sick day notice")).getAllByText("Draft")).toHaveLength(1);
    expect(within(cardOf("Sick day notice")).getByText("Only you can see it until it’s turned on.")).toBeInTheDocument();
    // The last edit is a date, not a count of days.
    expect(within(cardOf("Sick day notice")).getByText(/^Edited 9 Dec/)).toBeInTheDocument();
    expect(menuOf("Sick day notice")).toEqual(["Edit", "Duplicate", "Change owner", "Delete"]);

    expect(within(cardOf("Equipment return")).getByText(/^· failed on/)).toBeInTheDocument();
  });

  it("route the pause buttons, See why and the menu to where they act", () => {
    renderList();

    fireEvent.click(within(cardOf("Expiring vacation days")).getByRole("button", { name: "Fix the step" }));
    expect(push).toHaveBeenLastCalledWith("/automations/a5?step=s4");

    fireEvent.click(within(cardOf("Equipment return")).getByRole("button", { name: "See why" }));
    expect(push).toHaveBeenLastCalledWith("/automations?tab=activity&automation=a4&chip=FAILED&run=r9");

    fireEvent.click(within(cardOf("Probation review reminder")).getByRole("menuitem", { name: "Turn on" }));
    expect(push).toHaveBeenLastCalledWith("/automations/a2?turnOn=1");

    fireEvent.click(within(cardOf("New hire: first week")).getByRole("menuitem", { name: "History" }));
    expect(push).toHaveBeenLastCalledWith("/automations?tab=activity&automation=a1");
  });

  it("offer a viewer no menu and no buttons", () => {
    renderList(false);

    screen.getAllByTestId("automation-card").forEach((card) => expect(within(card).queryAllByRole("menuitem")).toHaveLength(0));
    expect(screen.queryByRole("button", { name: "Make me the owner" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "See why" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "New hire: first week" })).toHaveAttribute("href", "/automations/a1");
  });
});

describe("the filters", () => {
  it("narrow by kind and by search, and clear back", () => {
    renderList();

    fireEvent.click(screen.getByRole("button", { name: "Agents" }));
    expect(screen.getByText("No agents match")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Clear all" }));
    expect(screen.getAllByTestId("automation-card")).toHaveLength(5);

    fireEvent.change(screen.getByRole("textbox", { name: "Search in Agents & flows" }), { target: { value: "laptop" } });
    expect(screen.getByText("Nothing called “laptop”")).toBeInTheDocument();
  });

  it("narrow by status from the Status menu, which names the status picked", () => {
    renderList();

    fireEvent.click(screen.getByRole("menuitemradio", { name: "Paused" }));
    expect(screen.getAllByTestId("automation-card")).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Paused" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("menuitemradio", { name: "Draft" }));
    expect(screen.getAllByTestId("automation-card")).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Sick day notice" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("menuitemradio", { name: "Any status" }));
    expect(screen.getAllByTestId("automation-card")).toHaveLength(5);
    expect(screen.getByRole("button", { name: "Status" })).toBeInTheDocument();
  });

  it("offer the archive by a quiet chip, and lead back by pressing it again", () => {
    archivedCount = 2;
    renderList();

    expect(screen.getByRole("button", { name: "Status" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Archived 2" }));
    expect(screen.queryByRole("button", { name: "Agents" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Status" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Archived 2" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Archived 2" }));
    expect(screen.getByRole("button", { name: "Agents" })).toBeInTheDocument();
  });
});

describe("Mine and the kinds", () => {
  const agent = {
    id: "g1",
    name: "Team coverage",
    watches: "Time off requests in Design",
    tellsWhen: "Half of a team is off",
    tellsIn: ["inbox" as const],
    status: "on" as const,
    createdAt: "2026-12-01T10:00:00Z",
    chatId: null,
    feed: [],
  };

  it("Mine keeps what the reader owns, with their agents first", () => {
    list = [summary({ id: "m", name: "Mine", owner: { id: "viewer", name: "Me" } }), summary({ id: "o", name: "Others'" })];
    render(<AutomationsListContainer canManage onOpenNew={jest.fn()} scope="mine" agents={[agent]} />);

    expect(screen.getByTestId("agent-card")).toHaveTextContent("Team coverage");
    expect(screen.getAllByTestId("automation-card")).toHaveLength(1);
    expect(screen.queryByRole("link", { name: "Others'" })).not.toBeInTheDocument();
  });

  it("the kind chips split agents from flows", () => {
    list = [summary({ id: "m", name: "Mine", owner: { id: "viewer", name: "Me" } })];
    render(<AutomationsListContainer canManage onOpenNew={jest.fn()} scope="mine" agents={[agent]} />);

    fireEvent.click(screen.getByRole("button", { name: "Agents" }));
    expect(screen.queryByTestId("automation-card")).not.toBeInTheDocument();
    expect(screen.getByTestId("agent-card")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Flows" }));
    expect(screen.queryByTestId("agent-card")).not.toBeInTheDocument();
    expect(screen.getAllByTestId("automation-card")).toHaveLength(1);
  });
});

describe("the states", () => {
  it("Mine empty while the company has some — the short invitation, no search", () => {
    list = [summary({ id: "o", name: "Others'" })];
    const onOpenNew = jest.fn();
    render(<AutomationsListContainer canManage onOpenNew={onOpenNew} scope="mine" companyHasSome />);

    expect(screen.getByText("You have no agents or flows yet")).toBeInTheDocument();
    expect(screen.queryByRole("textbox", { name: "Search in Agents & flows" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Create" }));
    expect(onOpenNew).toHaveBeenCalledWith(false);
  });

  it("Mine empty with something of the reader's archived — the archive is still reachable", () => {
    list = [summary({ id: "o", name: "Others'" })];
    archivedList = [summary({ id: "a", name: "Old welcome email", owner: { id: "viewer", name: "Me" } })];
    render(<AutomationsListContainer canManage onOpenNew={jest.fn()} scope="mine" companyHasSome />);

    expect(screen.getByText("You have no agents or flows yet")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Archived 1" })).toBeInTheDocument();
  });

  it("the owner's face on Company only", () => {
    renderList();
    expect(within(cardOf("Probation review reminder")).getByLabelText("Owner: Marta Nowak")).toBeInTheDocument();
  });

  it("nothing yet — the AI field and the two ways, no toolbar", () => {
    list = [];
    const { onOpenNew } = renderList();

    expect(screen.getByText("No agents or flows yet")).toBeInTheDocument();
    expect(screen.queryByRole("textbox", { name: "Search in Agents & flows" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Pick a template" }));
    expect(onOpenNew).toHaveBeenCalledWith(true);

    fireEvent.change(screen.getByLabelText("Describe what should happen"), { target: { value: "Remind managers" } });
    fireEvent.click(screen.getByRole("button", { name: "Draft with AI" }));
    expect(ask).toHaveBeenLastCalledWith("Remind managers");
  });

  it("an error, with a way to try again", () => {
    listState = { isLoading: false, error: new Error("boom") };
    renderList();

    expect(screen.getByText("We couldn’t load agents and flows")).toBeInTheDocument();
    expect(screen.getByText("They keep running. Try again in a moment.")).toBeInTheDocument();
  });
});

describe("the dialogs", () => {
  it("Duplicate confirms, then says so", async () => {
    mocked(actions.duplicateAutomationAction).mockResolvedValue(ok(summary({ id: "copy" })));
    renderList();

    fireEvent.click(within(cardOf("New hire: first week")).getByRole("menuitem", { name: "Duplicate" }));
    expect(screen.getByText("Duplicate New hire: first week?")).toBeInTheDocument();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Duplicate" })));

    expect(actions.duplicateAutomationAction).toHaveBeenCalledWith("a1");
    expect(showSuccess).toHaveBeenCalledWith("Flow duplicated");
  });

  it("Archive counts what waits, archives, and Undo unarchives", async () => {
    mocked(actions.archiveAutomationAction).mockResolvedValue(ok());
    mocked(actions.unarchiveAutomationAction).mockResolvedValue(ok());
    list[0] = summary({ ...list[0], waiting: 3 });
    renderList();

    fireEvent.click(within(cardOf("New hire: first week")).getByRole("menuitem", { name: "Archive" }));
    expect(screen.getByText(/3 requests waiting on a manager stay as they are/)).toBeInTheDocument();
    const confirm = screen.getByRole("button", { name: "Archive" });
    await act(async () => fireEvent.click(confirm));

    expect(actions.archiveAutomationAction).toHaveBeenCalledWith("a1");
    const toast = mocked(showUndoToast).mock.calls[0][0] as { message: string; onUndo: () => Promise<unknown> };
    expect(toast.message).toBe("Flow archived");
    await act(async () => {
      await toast.onUndo();
    });
    expect(actions.unarchiveAutomationAction).toHaveBeenCalledWith("a1");
  });

  it("Archive keeps the dialog open with the refusal when it fails", async () => {
    mocked(actions.archiveAutomationAction).mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "Something went wrong. Try again." });
    renderList();

    fireEvent.click(within(cardOf("New hire: first week")).getByRole("menuitem", { name: "Archive" }));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Archive" })));

    expect(screen.getByRole("alert")).toHaveTextContent(/./);
    expect(screen.getByText("Archive New hire: first week?")).toBeInTheDocument();
  });

  it("Delete deletes a draft", async () => {
    mocked(actions.deleteAutomationAction).mockResolvedValue(ok());
    renderList();

    fireEvent.click(within(cardOf("Sick day notice")).getByRole("menuitem", { name: "Delete" }));
    expect(screen.getByText("It was never turned on, so nothing ran. You can’t undo this.")).toBeInTheDocument();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Delete flow" })));

    expect(actions.deleteAutomationAction).toHaveBeenCalledWith("a3");
    expect(showSuccess).toHaveBeenCalledWith("Flow deleted");
  });

  it("Pause fires at once, and Undo turns it on for new cases only", async () => {
    mocked(actions.turnOffAutomationAction).mockResolvedValue(ok());
    mocked(actions.turnOnAutomationAction).mockResolvedValue(ok());
    renderList();

    await act(async () => fireEvent.click(within(cardOf("New hire: first week")).getByRole("menuitem", { name: "Pause" })));

    expect(actions.turnOffAutomationAction).toHaveBeenCalledWith("a1");
    const toast = mocked(showUndoToast).mock.calls[0][0] as { message: string; onUndo: () => Promise<unknown> };
    expect(toast.message).toBe("Flow paused");
    await act(async () => {
      await toast.onUndo();
    });
    expect(actions.turnOnAutomationAction).toHaveBeenCalledWith({ id: "a1", request: { backfill: "NONE", confirmVolume: true } });
  });

  it("Pause's refusal goes to the card", async () => {
    mocked(actions.turnOffAutomationAction).mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "No." });
    renderList();

    await act(async () => fireEvent.click(within(cardOf("New hire: first week")).getByRole("menuitem", { name: "Pause" })));

    expect(showError).toHaveBeenCalled();
    expect(showUndoToast).not.toHaveBeenCalled();
  });

  it("Make me the owner names who left and can turn it on now", async () => {
    mocked(actions.takeOverAutomationAction).mockResolvedValue(ok());
    renderList();

    fireEvent.click(within(cardOf("Probation review reminder")).getByRole("button", { name: "Make me the owner" }));
    expect(screen.getByText("Marta Nowak, its owner, has left the company, so it needs a new owner.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox"));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Make me the owner" })));

    expect(actions.takeOverAutomationAction).toHaveBeenCalledWith({ id: "a2", turnOnNow: true });
    expect(showSuccess).toHaveBeenCalledWith("You’re the owner now");
  });

  it("Change owner pressed with nobody picked says so under the picker", async () => {
    mocked(actions.changeAutomationOwnerAction).mockResolvedValue(ok());
    renderList();

    fireEvent.click(within(cardOf("New hire: first week")).getByRole("menuitem", { name: "Change owner" }));
    expect(screen.getByText("Who should own New hire: first week?")).toBeInTheDocument();
    const confirm = screen.getByRole("button", { name: "Change owner" });
    expect(confirm).toBeEnabled();
    fireEvent.click(confirm);
    expect(screen.getByText("Choose the new owner")).toBeInTheDocument();
    expect(actions.changeAutomationOwnerAction).not.toHaveBeenCalled();

    fireEvent.focus(screen.getByRole("combobox"));
    // The owner now is not offered again.
    expect(screen.queryByRole("option", { name: /Ulia Tykoon/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Jonas Petrauskas/ }));
    expect(screen.getByText("Runs already going finish as they are. New runs come from Jonas.")).toBeInTheDocument();

    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Change owner" })));
    expect(actions.changeAutomationOwnerAction).toHaveBeenCalledWith({ id: "a1", userId: "u2" });
    expect(showSuccess).toHaveBeenCalledWith("Jonas Petrauskas owns it now");
  });
});
