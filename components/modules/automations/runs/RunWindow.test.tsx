import { act, fireEvent, render, screen } from "@testing-library/react";
import type { AutomationDefinition, AutomationRun, AutomationRunStep, StepSpec } from "@/models/automations";
import { partialMock } from "@/test/types";
import { ActionStatus } from "@/components/models/ActionStatus";
import * as actions from "@/components/modules/automations/actions/automationActions";
import { showSuccess } from "@/lib/errors/errorToast";
import { showUndoToast } from "@/lib/feedback/undoToast";
import { RunWindow } from "./RunWindow";

jest.mock("@/components/modules/automations/actions/automationActions", () => ({
  skipAutomationStepAction: jest.fn(),
  reassignAutomationStepAction: jest.fn(),
  retryAutomationRunAction: jest.fn(),
  cancelAutomationRunAction: jest.fn(),
  restoreAutomationRunAction: jest.fn(),
}));

let current: AutomationRun | null = null;
jest.mock("@/components/modules/automations/hooks", () => ({
  useAutomationRun: () => ({ data: current, isLoading: false, error: null, refetch: () => undefined }),
  useAutomationMutation:
    <TInput,>(action: (input: TInput) => Promise<{ status: string; data?: unknown }>) => ({
      isPending: false,
      mutateAsync: async (input: TInput) => (await action(input)).data,
    }),
}));

jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn(), showError: jest.fn() }));
jest.mock("@/lib/feedback/undoToast", () => ({ showUndoToast: jest.fn() }));

jest.mock("./seams", () => ({
  useAutomationWords: () => ({
    triggerTitle: () => "Time off over 10 days is requested",
    stepTitle: (step: { id: string }) => `Step ${step.id}`,
    // The real lookup's shape: the signing a wait points at, by its title.
    signingWaitedOnTitle: (step: { taskStepId?: string | null }, def?: { steps: { id: string; type: string; title?: string | null }[] } | null) =>
      def?.steps.find((s) => s.id === step.taskStepId && s.type === "SIGN_DOCUMENT")?.title ?? null,
  }),
  PersonOptionBody: jest.requireActual("@/components/modules/automations/settings/people/PeoplePicker").PersonOptionBody,
  PEOPLE_EXTRAS: ["office", "job"],
}));

jest.mock("@/components/audience/hooks/useSegmentResolve", () => ({
  useSegmentResolve: () => ({
    items: [
      {
        id: "u-9",
        firstName: "Jonas",
        lastName: "Petrauskas",
        email: null,
        extras: { job: { id: "j-1", name: "People partner" }, office: { id: "o-1", name: "Vilnius" } },
      },
    ],
    isLoading: false,
    hasNextPage: false,
    isFetchingNextPage: false,
    fetchNextPage: () => Promise.resolve(),
  }),
}));

const ok = { status: ActionStatus.SUCCESS, data: null };

const task = (id: string): StepSpec => ({ id, type: "CREATE_TASK", title: "Plan cover" });
const definition: AutomationDefinition = {
  trigger: { type: "EVENT", event: "TIME_OFF_REQUESTED" },
  conditions: { filters: [], excludeUserIds: [] },
  steps: [{ id: "s1", type: "NOTIFY" }, task("s2"), { id: "s3", type: "SEND_EMAIL" }],
};

const step = (stepId: string, status: AutomationRunStep["status"], extra: Partial<AutomationRunStep> = {}): AutomationRunStep => ({
  id: `row-${stepId}`,
  stepId,
  position: Number(stepId.slice(1)),
  path: "",
  actionType: stepId === "s2" ? "CREATE_TASK" : "NOTIFY",
  plannedDate: null,
  effectiveDate: null,
  runAt: null,
  status,
  reason: null,
  ranLate: false,
  result: {},
  finishedAt: null,
  ...extra,
});

const runOf = (status: AutomationRun["status"], steps: AutomationRunStep[]): AutomationRun =>
  partialMock<AutomationRun>({
    id: "run-1",
    ruleId: "rule-1",
    versionNo: 4,
    person: { id: "p", name: "Ieva Petraitė", avatarUrl: null, jobTitle: null, office: null },
    triggerType: "EVENT",
    about: { kind: "TIME_OFF", leaveType: "Vacation" },
    status,
    ranLate: false,
    daysLate: 0,
    createdAt: "2026-11-03T09:14:00",
    steps,
  });

const show = (run: AutomationRun, canManage = true) => {
  current = run;
  return render(<RunWindow runId="run-1" definition={definition} canManage={canManage} onClose={() => undefined} />);
};

beforeEach(() => {
  for (const fn of Object.values(actions)) if (jest.isMockFunction(fn)) fn.mockResolvedValue(ok);
});

describe("the run window", () => {
  it("offers a failed task step its two fixes, and the run a retry", async () => {
    show(runOf("FAILED", [step("s1", "DONE"), step("s2", "FAILED", { reason: "NO_ASSIGNEE: Marta left" }), step("s3", "SCHEDULED")]));

    expect(screen.getByText("Ieva Petraitė, Vacation")).toBeInTheDocument();
    expect(screen.getByText("It failed: there is nobody to give it to.")).toBeInTheDocument();
    expect(screen.getByText("after that")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Cancel this run" })).not.toBeInTheDocument();

    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Skip this step" })));
    expect(actions.skipAutomationStepAction).toHaveBeenCalledWith({ runId: "run-1", stepId: "row-s2" });
    expect(showSuccess).toHaveBeenCalledWith("Step skipped");

    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Retry the run" })));
    expect(actions.retryAutomationRunAction).toHaveBeenCalledWith("run-1");
    expect(showSuccess).toHaveBeenCalledWith("Run retried");
  });

  it("gives a failed task step to the person picked", async () => {
    show(runOf("FAILED", [step("s2", "FAILED", { reason: "NO_ASSIGNEE" })]));
    fireEvent.click(screen.getByRole("button", { name: "Choose an owner" }));
    // The option reads as every person picker's: the name, then "job · office" under it.
    expect(await screen.findByText("People partner · Vilnius")).toBeInTheDocument();
    await act(async () => fireEvent.click(await screen.findByRole("button", { name: /Jonas Petrauskas/ })));
    expect(actions.reassignAutomationStepAction).toHaveBeenCalledWith({ runId: "run-1", stepId: "row-s2", userId: "u-9" });
    expect(showSuccess).toHaveBeenCalledWith("Owner chosen. The step runs again.");
  });

  it("offers only Skip on a failed step that gives nobody work", () => {
    show(runOf("FAILED", [step("s1", "FAILED", { reason: "MISSING_PLACEHOLDER" })]));
    expect(screen.getByRole("button", { name: "Skip this step" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Choose an owner" })).not.toBeInTheDocument();
  });

  it("says who a waiting step waits for, and lets a waiting run be cancelled without an Undo", async () => {
    show(
      runOf("WAITING", [
        step("s1", "WAITING", {
          runAt: "2026-11-03T09:14:00",
          result: { until: "APPROVAL", approverName: "Marta", waitingUntil: "2026-11-06" },
        }),
      ]),
    );
    expect(screen.getByText(/Waiting for Marta\./)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Retry the run" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Skip this step" })).not.toBeInTheDocument();

    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Cancel this run" })));
    expect(actions.cancelAutomationRunAction).toHaveBeenCalledWith("run-1");
    expect(showSuccess).toHaveBeenCalledWith("Run canceled");
    expect(showUndoToast).not.toHaveBeenCalled();
  });

  // The run window names the document a held wait is waiting on.
  it("says a wait on a signing waits until the document is signed", () => {
    current = runOf("WAITING", [step("s2", "WAITING", { actionType: "WAIT_UNTIL", result: { until: "TASK_DONE" } })]);
    const signing: AutomationDefinition = {
      ...definition,
      steps: [
        { id: "d1", type: "SIGN_DOCUMENT", title: "Offer letter" },
        { id: "s2", type: "WAIT_UNTIL", until: "TASK_DONE", taskStepId: "d1" },
      ],
    };
    render(<RunWindow runId="run-1" definition={signing} canManage onClose={() => undefined} />);
    expect(screen.getByText(/Waiting until Offer letter is signed\./)).toBeInTheDocument();
    expect(screen.queryByText(/Waiting until the task is done/)).not.toBeInTheDocument();
  });

  it("says when a step held for its time of day runs, not that it waits for an answer", () => {
    show(runOf("WAITING", [step("s1", "WAITING", { runAt: "2026-11-07T20:45:00Z", result: { until: "TIME" } })]));
    expect(screen.getByText(/^Waits until .+ on .+\.$/)).toBeInTheDocument();
    expect(screen.queryByText("Waiting for an answer.")).not.toBeInTheDocument();
  });

  it("cancels a scheduled run with an Undo that restores it", async () => {
    show(runOf("SCHEDULED", [step("s1", "SCHEDULED", { effectiveDate: "2026-11-12" })]));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Cancel this run" })));
    expect(showUndoToast).toHaveBeenCalledTimes(1);
    const { message, onUndo } = (showUndoToast as jest.Mock).mock.calls[0][0] as { message: string; onUndo: () => Promise<unknown> };
    expect(message).toBe("Run canceled");
    await act(async () => {
      await onUndo();
    });
    expect(actions.restoreAutomationRunAction).toHaveBeenCalledWith("run-1");
  });

  it("says once why the steps left were canceled, and gives them no day ahead", () => {
    const canceled = { reason: "REHIRED", effectiveDate: "2026-11-09" };
    show(runOf("CANCELLED", [step("s1", "DONE"), step("s2", "CANCELLED", canceled), step("s3", "CANCELLED", canceled)]));

    expect(screen.getAllByText("It was canceled: the person was hired again.")).toHaveLength(1);
    expect(screen.queryByText(/9 Nov/)).not.toBeInTheDocument();
  });

  it("shows a viewer the run with no actions", () => {
    show(runOf("FAILED", [step("s2", "FAILED", { reason: "NO_ASSIGNEE" })]), false);
    expect(screen.queryByRole("button", { name: "Skip this step" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Choose an owner" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Retry the run" })).not.toBeInTheDocument();
  });

  it("tells the editor which run it shows", () => {
    const onRun = jest.fn();
    current = runOf("DONE", []);
    const view = render(<RunWindow runId="run-1" definition={definition} canManage onRun={onRun} onClose={() => undefined} />);
    expect(onRun).toHaveBeenLastCalledWith(current);
    view.unmount();
    expect(onRun).toHaveBeenLastCalledWith(null);
  });
});
