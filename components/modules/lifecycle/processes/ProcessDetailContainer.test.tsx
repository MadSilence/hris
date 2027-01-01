import * as React from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { ProcessDetailContainer } from "./ProcessDetailContainer";
import { useLifecycleProcess } from "@/components/modules/lifecycle/hooks";
import {
  copyJoinerLinkAction, keepProcessDatesAction, moveProcessTasksAction,
} from "@/components/modules/lifecycle/actions/lifecycleActions";
import { ActionStatus } from "@/components/models/ActionStatus";
import { showSuccess } from "@/lib/errors/errorToast";
import { aProcess, aTask } from "@/test/fixtures/lifecycleProcess";
import type { Process } from "@/models/lifecycle";
import { onDay } from "@/test/onDay";

onDay("2026-12-07");

const replace = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn(), replace }),
  usePathname: () => "/processes/proc1",
  useSearchParams: () => new URLSearchParams(),
}));
jest.mock("@/components/auth/PermissionGate", () => ({
  PermissionGate: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({
  useCurrentUser: () => ({ userId: "me" }),
}));
let mockToday = "2026-12-01";
jest.mock("@/components/hooks/useCompanyToday", () => ({ useCompanyToday: () => mockToday }));
jest.mock("@/components/hooks/useUser/useUser", () => ({ useUser: () => ({ data: { pronouns: "SHE" } }) }));
jest.mock("@/components/providers/AssistantContext", () => ({ useAssistantPageFacts: jest.fn() }));
jest.mock("@/components/modules/lifecycle/joiner", () => ({
  JoinerLinkPage: () => null, JoinerLoadFailed: () => null, JoinerLoading: () => null, usePreviewSource: () => ({}),
}));
jest.mock("@/components/modules/tasks/hooks/useTaskActions", () => ({
  useTaskActions: () => ({ complete: jest.fn(), move: jest.fn(), busy: new Set(), invalidate: jest.fn() }),
}));
jest.mock("@/components/modules/lifecycle/actions/lifecycleActions");
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn(), showActionError: jest.fn(), showError: jest.fn() }));
jest.mock("@/components/modules/lifecycle/hooks", () => ({
  useLifecycleProcess: jest.fn(),
  useInvalidateLifecycle: () => jest.fn(),
  useProcessDeleteImpact: () => ({ data: undefined, isLoading: false, isError: false }),
  useProcessLinkPage: () => ({ data: undefined, error: null }),
  useProcessLinkPreview: () => ({ data: undefined, isError: false }),
}));

const showing = (process: Process) =>
  (useLifecycleProcess as jest.Mock).mockReturnValue({ data: process, isLoading: false, error: null, refetch: jest.fn() });

const ok = { status: ActionStatus.SUCCESS, data: aProcess() };

describe("ProcessDetailContainer", () => {
  beforeEach(() => jest.clearAllMocks());

  it("lays the tasks out by phase under the title, the meta line and the bar", () => {
    showing(aProcess());
    render(<ProcessDetailContainer processId="proc1" />);
    expect(screen.getByRole("heading", { name: "Onboarding for Anna Miller" })).toBeInTheDocument();
    expect(screen.getByText("Peter Clark, onboarding manager")).toBeInTheDocument();
    expect(screen.getByText("Day 1")).toBeInTheDocument();
    expect(screen.getByTestId("phase-grid")).toHaveTextContent("Order a laptop");
  });

  it("makes Add task the main button while tasks are open, with Finish process first in the menu", async () => {
    showing(aProcess());
    render(<ProcessDetailContainer processId="proc1" />);
    expect(screen.getByRole("button", { name: "Add task" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Finish process" })).not.toBeInTheDocument();

    fireEvent.keyDown(screen.getByRole("button", { name: "Process actions" }), { key: "Enter" });
    const items = await screen.findAllByRole("menuitem");
    expect(items[0]).toHaveTextContent("Finish process");
  });

  it("brings Finish process back as the main button once every task is done", () => {
    showing(aProcess({ tasks: [aTask({ status: "DONE" })] }));
    render(<ProcessDetailContainer processId="proc1" />);
    expect(screen.getByRole("button", { name: "Finish process" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add task" })).toBeInTheDocument();
  });

  it("draws no progress line for a finished process with no tasks", () => {
    showing(aProcess({ status: "COMPLETED", closedAt: "2026-12-18T10:00:00Z", tasks: [] }));
    render(<ProcessDetailContainer processId="proc1" />);
    expect(screen.queryByText(/0 of 0/)).not.toBeInTheDocument();
  });

  it("calls a finished process Finished, with the day it ended", () => {
    showing(aProcess({ status: "COMPLETED", closedAt: "2026-12-18T10:00:00Z" }));
    render(<ProcessDetailContainer processId="proc1" />);
    expect(screen.getAllByText("Finished").length).toBeGreaterThan(0);
    expect(screen.getByText(/^Finished .*18 Dec/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Finish process" })).not.toBeInTheDocument();
  });

  it("gives a reader without edit rights the board only: no Add task, Finish or menu", () => {
    showing(aProcess({ capabilities: { canEdit: false, canMoveDue: false, canReassign: false, canFinish: false, canDelete: false } }));
    render(<ProcessDetailContainer processId="proc1" />);
    expect(screen.queryByRole("button", { name: "Add task" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Finish process" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Process actions" })).not.toBeInTheDocument();
  });

  it("offers Cancel process only to a reader who may finish it", async () => {
    showing(aProcess({ capabilities: { canEdit: true, canMoveDue: true, canReassign: true, canFinish: false, canDelete: false } }));
    render(<ProcessDetailContainer processId="proc1" />);
    fireEvent.keyDown(screen.getByRole("button", { name: "Process actions" }), { key: "Enter" });
    const items = (await screen.findAllByRole("menuitem")).map((item) => item.textContent);
    expect(items).not.toContain("Cancel process");
    expect(items).toContain("Change mentor");
  });

  it("reads whether the person has started by the company's day", () => {
    showing(aProcess({ anchorDate: "2026-12-07" }));
    mockToday = "2026-12-06";
    const { unmount } = render(<ProcessDetailContainer processId="proc1" />);
    expect(screen.getByText(/^Starts .*7 Dec/)).toBeInTheDocument();
    unmount();
    mockToday = "2026-12-07";
    render(<ProcessDetailContainer processId="proc1" />);
    expect(screen.getByText(/^Started .*7 Dec/)).toBeInTheDocument();
    mockToday = "2026-12-01";
  });

  describe("when the start date moved", () => {
    const drifted = aProcess({
      anchorDrift: { from: "2026-12-07", to: "2026-12-14", openTaskCount: 8, changes: [] },
    });

    it("asks whether the open tasks move with it", () => {
      showing(drifted);
      render(<ProcessDetailContainer processId="proc1" />);
      expect(screen.getByText(/The start date moved from .*7 Dec to .*14 Dec\./)).toBeInTheDocument();
      expect(screen.getByText("Move the 8 open tasks with it? Done tasks stay where they are.")).toBeInTheDocument();
    });

    it("keeps the dates on Keep dates", async () => {
      showing(drifted);
      (keepProcessDatesAction as jest.Mock).mockResolvedValue(ok);
      render(<ProcessDetailContainer processId="proc1" />);
      fireEvent.click(screen.getByRole("button", { name: "Keep dates" }));
      await waitFor(() => expect(keepProcessDatesAction).toHaveBeenCalledWith("proc1"));
      expect(moveProcessTasksAction).not.toHaveBeenCalled();
    });

    it("moves them on Move tasks", async () => {
      showing(drifted);
      (moveProcessTasksAction as jest.Mock).mockResolvedValue(ok);
      render(<ProcessDetailContainer processId="proc1" />);
      fireEvent.click(screen.getByRole("button", { name: "Move tasks" }));
      await waitFor(() => expect(moveProcessTasksAction).toHaveBeenCalledWith("proc1"));
      await waitFor(() => expect(showSuccess).toHaveBeenCalledWith("8 tasks moved"));
    });

    it("offers no choice to a reader who may not edit", () => {
      showing({ ...drifted, capabilities: { canEdit: false, canMoveDue: false, canReassign: false, canFinish: false, canDelete: false } });
      render(<ProcessDetailContainer processId="proc1" />);
      expect(screen.queryByRole("button", { name: "Move tasks" })).not.toBeInTheDocument();
    });
  });

  describe("the link line", () => {
    const linked = aProcess({
      link: { active: true, sentAt: "2026-11-23T09:00:00Z", openedAt: null, email: "anna@example.com" },
      tasks: [aTask({ assigneeKind: "TARGET", assignee: { id: "anna", name: "Anna Miller" }, dueKind: "BEFORE_START", dueDate: "2998-12-20" })],
    });

    it("puts the link's two actions first in the menu", async () => {
      showing(linked);
      render(<ProcessDetailContainer processId="proc1" />);
      fireEvent.keyDown(screen.getByRole("button", { name: "Process actions" }), { key: "Enter" });
      const items = (await screen.findAllByRole("menuitem")).map((item) => item.textContent);
      expect(items.slice(0, 3)).toEqual(["Edit link page", "Send Anna the link again", "Finish process"]);
    });

    it("says which empty fields hold the welcome message back, and where to fill them in", () => {
      showing({ ...linked, messageWaitsFor: ["office", "jobTitle"] });
      render(<ProcessDetailContainer processId="proc1" />);
      expect(screen.getByText("The welcome message isn’t on the page yet, Office and Job are empty")).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "Fill in" })).toHaveAttribute("href", expect.stringMatching(/\/organization\/people\/.+\/personal$/));
    });

    it("says where the person's tasks before day 1 are and whether the link was opened", () => {
      showing(linked);
      render(<ProcessDetailContainer processId="proc1" />);
      const line = screen.getByTestId("link-line");
      expect(line).toHaveTextContent("Anna’s tasks before day 1 are on her link page");
      expect(line).toHaveTextContent("Not opened yet");
      expect(screen.getByText("On the link page")).toBeInTheDocument();
    });

    it("warns before copying, then copies and says so", async () => {
      showing(linked);
      (copyJoinerLinkAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS, data: { url: "https://acme.noddo/joining?token=x" } });
      const writeText = jest.fn().mockResolvedValue(undefined);
      Object.assign(navigator, { clipboard: { writeText } });
      render(<ProcessDetailContainer processId="proc1" />);

      fireEvent.click(within(screen.getByTestId("link-line")).getByRole("button", { name: "Copy link" }));
      expect(copyJoinerLinkAction).not.toHaveBeenCalled();
      const warning = await screen.findByRole("alertdialog");
      expect(warning).toHaveTextContent("Whoever opens this link acts as Anna");

      fireEvent.click(within(warning).getByRole("button", { name: "Copy link" }));
      await waitFor(() => expect(writeText).toHaveBeenCalledWith("https://acme.noddo/joining?token=x"));
      expect(showSuccess).toHaveBeenCalledWith("Link copied");
    });

    it("shows the fresh link when the browser will not copy it, since the old one no longer works", async () => {
      showing(linked);
      (copyJoinerLinkAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS, data: { url: "https://acme.noddo/joining?token=y" } });
      Object.assign(navigator, { clipboard: { writeText: jest.fn().mockRejectedValue(new Error("Write permission denied")) } });
      render(<ProcessDetailContainer processId="proc1" />);

      fireEvent.click(within(screen.getByTestId("link-line")).getByRole("button", { name: "Copy link" }));
      fireEvent.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Copy link" }));
      expect(await screen.findByLabelText("Link")).toHaveValue("https://acme.noddo/joining?token=y");
      expect(showSuccess).not.toHaveBeenCalledWith("Link copied");
    });

    it("opens the page as the person sees it", () => {
      showing(linked);
      render(<ProcessDetailContainer processId="proc1" />);
      fireEvent.click(screen.getByRole("button", { name: "Open the page" }));
      expect(replace).toHaveBeenCalledWith("/processes/proc1?linkPreview=1", { scroll: false });
    });

    it("has no copy for a reader who may not edit", () => {
      showing({ ...linked, capabilities: { canEdit: false, canMoveDue: false, canReassign: false, canFinish: false, canDelete: false } });
      render(<ProcessDetailContainer processId="proc1" />);
      expect(within(screen.getByTestId("link-line")).queryByRole("button", { name: "Copy link" })).not.toBeInTheDocument();
    });
  });

  it("says when a process has no tasks", () => {
    showing(aProcess({ tasks: [] }));
    render(<ProcessDetailContainer processId="proc1" />);
    expect(screen.getByText("This process has no tasks")).toBeInTheDocument();
  });
});
