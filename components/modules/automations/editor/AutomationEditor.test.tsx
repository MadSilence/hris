import * as React from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { TooltipProvider } from "@/components/desact/tooltip";
import { ActionStatus } from "@/components/models/ActionStatus";
import { newStep } from "@/components/modules/automations/model/tree";
import type { ActionResult } from "@/lib/errors/withActionError";
import type { Automation, AutomationCatalog, AutomationCheck, AutomationDefinition, StepSpec } from "@/models/automations";
import { partialMock } from "@/test/types";
import * as actions from "@/components/modules/automations/actions/automationActions";
import { showUndoToast } from "@/lib/feedback/undoToast";
import { AutomationEditor, type AutomationEditorInitial } from "./AutomationEditor";
import { noddoAiDraft } from "./ai/noddoAiDraft";

const push = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace: jest.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
jest.mock("@/components/providers/CompanyDataProvider/CompanyDataProvider", () => ({
  useCompanyData: () => ({ company: { name: "Acme" } }),
}));
jest.mock("@/lib/feedback/undoToast", () => ({ showUndoToast: jest.fn() }));
jest.mock("sonner", () => ({ toast: { success: jest.fn(), error: jest.fn() } }));
jest.mock("@/components/modules/automations/actions/automationActions", () => ({
  createAutomationAction: jest.fn(),
  saveAutomationDraftAction: jest.fn(),
  discardAutomationChangesAction: jest.fn(),
  renameAutomationAction: jest.fn(),
  saveAutomationAction: jest.fn(),
  turnOnAutomationAction: jest.fn(),
  turnOffAutomationAction: jest.fn(),
  undoTurnOnAutomationAction: jest.fn(),
}));

const runCheck = jest.fn<Promise<AutomationCheck>, [unknown]>();
jest.mock("@/components/modules/automations/hooks", () => ({
  useAutomationCheck: () => ({ mutateAsync: (input: unknown) => runCheck(input) }),
  useAutomationMutation: <I, O>(action: (input: I) => Promise<ActionResult<O>>) => ({
      isPending: false,
      mutateAsync: async (input: I) => {
        const result = await action(input);
        if (result.status === "ERROR") throw new Error(result.errorMessage ?? "failed");
        return result.data as O;
      },
  }),
}));

// The other parts' windows, as stand-ins: what they are handed is what is under test here.
jest.mock("./seams", () => ({
  useAutomationWords: () => ({
    triggerTitle: () => "Time off is requested",
    triggerLine: () => "Time off is requested",
    triggerSubtitle: () => "Any time off",
    recipients: (rs: Array<{ kind: string }> | null) => (rs && rs.length ? rs.map((r) => (r.kind === "MANAGER" ? "their manager" : r.kind)).join(" and ") : null),
    stepKind: (s: StepSpec) => s.type,
    stepTitle: (s: StepSpec) => `Title ${s.id}`,
    stepSubtitle: () => null,
    sentence: () => [{ text: "When time off is requested.", stepId: null, chip: false, placeholder: false }],
  }),
  choiceOf: (trigger: { type: string; event?: string } | null) => (trigger ? (trigger.event ?? trigger.type) : null),
  usePlaceholderLabel: () => (name: string) => name,
  TriggerList: () => <div>trigger list</div>,
  TriggerFields: () => <div>trigger fields</div>,
  StepFields: ({ step, problems }: { step: StepSpec; problems: unknown[] }) => (
    <div data-test="step-fields">
      fields {step.id} · {problems.length} problems
    </div>
  ),
  WhoItRunsFor: () => <div>who it runs for</div>,
  RunHistoryWindow: () => <div>run history</div>,
  TokenText: ({ value }: { value: string }) => <span>{value}</span>,
  TestRunBar: ({ onClose }: { onClose: () => void }) => (
    <button type="button" onClick={onClose}>
      close test run
    </button>
  ),
  RunWindow: () => <div>run window</div>,
  VersionsWindow: () => <div>versions</div>,
  // Counts its mounts: expanding must keep the same window, or the pick and the result are lost.
  TestRunWindow: ({ expanded, onExpand }: { expanded: boolean; onExpand: (v: boolean) => void }) => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const R = require("react") as typeof import("react");
    R.useEffect(() => {
      (globalThis as { testRunMounts?: number }).testRunMounts = ((globalThis as { testRunMounts?: number }).testRunMounts ?? 0) + 1;
    }, []);
    return (
      <div>
        test run {expanded ? "expanded" : "window"}
        <button type="button" onClick={() => onExpand(!expanded)}>toggle test size</button>
      </div>
    );
  },
}));

// The canvas as a list of cards, each with the "Add …" line it would draw.
jest.mock("./ai/noddoAiDraft", () => ({ noddoAiDraft: jest.fn() }));
jest.mock("./canvas/AutomationCanvas", () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { allSteps } = require("@/components/modules/automations/model/tree") as typeof import("@/components/modules/automations/model/tree");
  return {
  AutomationCanvas: (props: {
    definition: AutomationDefinition;
    needs: Map<string | null, string>;
    onSelectStep: (id: string) => void;
  }) => (
    <ul>
      {allSteps(props.definition).map((s) => (
        <li key={s.id}>
          <button type="button" onClick={() => props.onSelectStep(s.id)}>
            card {s.id}
          </button>
          {props.needs.get(s.id) && <span>{props.needs.get(s.id)}</span>}
        </li>
      ))}
    </ul>
  ),
  };
});

const ok = <T,>(data: T): ActionResult<T> => ({ status: ActionStatus.SUCCESS, data });

const definition: AutomationDefinition = {
  trigger: { type: "EVENT", event: "TIME_OFF_REQUESTED" },
  conditions: { filters: [], excludeUserIds: [] },
  steps: [{ ...newStep("s1", "REQUEST_APPROVAL"), assignee: null, declined: [newStep("s2", "SEND_EMAIL")] }],
};
const automation = partialMock<Automation>({
  id: "a1",
  name: "Long time off approval",
  description: null,
  icon: null,
  status: "DRAFT",
  origin: "BUILDER",
  versionNo: 0,
  runsGoing: 0,
  definition,
});
const check = (over: Partial<AutomationCheck> = {}): AutomationCheck => ({
  matchingCount: 48,
  matching: [],
  places: [],
  waitingCases: 0,
  messagesPerFiring: 1,
  volumeThreshold: 200,
  audiences: [],
  runsGoing: 0,
  examples: [],
  problems: [],
  ...over,
});
const catalog = partialMock<AutomationCatalog>({ actions: ["NOTIFY", "SEND_EMAIL", "REQUEST_APPROVAL"] });

const renderEditor = (over: Partial<AutomationEditorInitial> = {}) => {
  const draft = { name: automation.name, description: "", icon: null, definition };
  const initial: AutomationEditorInitial = {
    automation,
    draft,
    baseline: draft,
    persisted: over.draft ?? draft,
    tool: null,
    selectedStepId: null,
    runId: null,
    aiPrompt: null,
    turnOnOnLoad: false,
    ...over,
  };
  return render(
    <TooltipProvider>
      <AutomationEditor initial={initial} catalog={catalog} canManage />
    </TooltipProvider>,
  );
};

beforeEach(() => {
  runCheck.mockResolvedValue(check());
  jest.mocked(actions.turnOnAutomationAction).mockResolvedValue(
    ok({ automation: { ...automation, status: "ACTIVE" }, plannedRuns: 0, cancelledRuns: 0 }),
  );
  jest.mocked(actions.saveAutomationDraftAction).mockResolvedValue(ok(automation));
});

describe("AutomationEditor — turning on", () => {
  it("holds a turn-on with missing details: the banner, the card's line, the first step's settings", async () => {
    runCheck.mockResolvedValue(check({ problems: [{ stepId: "s1", field: "assignee", code: "REQUIRED", message: "" }] }));
    renderEditor();
    fireEvent.click(screen.getByRole("button", { name: "Turn on" }));

    expect(await screen.findByText("1 step needs details before you can turn this on.")).toBeInTheDocument();
    expect(screen.getByText("Choose who approves")).toBeInTheDocument();
    expect(screen.getByTestId("step-fields")).toHaveTextContent("fields s1 · 1 problems");
    expect(actions.turnOnAutomationAction).not.toHaveBeenCalled();
  });

  it("asks about the requests already waiting, turns on, and offers Undo", async () => {
    runCheck.mockResolvedValue(check({ waitingCases: 6 }));
    renderEditor();
    fireEvent.click(screen.getByRole("button", { name: "Turn on" }));

    const dialog = await screen.findByRole("dialog", { name: "Turn on Long time off approval?" });
    expect(within(dialog).getByText("Who should it run for?")).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("radio", { name: /^Also run it now for 6\swaiting requests$/ }));
    fireEvent.click(within(dialog).getByRole("button", { name: "Turn on" }));

    await waitFor(() =>
      expect(actions.turnOnAutomationAction).toHaveBeenCalledWith({ id: "a1", request: { backfill: "ALL", confirmVolume: false } }),
    );
    expect(showUndoToast).toHaveBeenCalledWith(expect.objectContaining({ message: "Flow turned on" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(screen.getByRole("button", { name: "Turn off" })).toBeInTheDocument();
  });

  it("opens the plain turn-on dialog when nothing is waiting", async () => {
    runCheck.mockResolvedValue(check({ audiences: ["MANAGER"] }));
    renderEditor();
    fireEvent.click(screen.getByRole("button", { name: "Turn on" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText((_, el) => el?.tagName === "SPAN" && /^It runs for \d+.(people|person)\.$/.test(el.textContent ?? ""))).toBeInTheDocument();
    // Who hears from it in words, not the backend's code.
    expect(within(dialog).getByText("Their manager will get requests and notifications from it.")).toBeInTheDocument();
    expect(within(dialog).queryByText("Who should it run for?")).not.toBeInTheDocument();
  });
});

describe("AutomationEditor — the step menu and leaving", () => {
  it("removes a step at once, with Undo, and × sends what is left to save, then leaves at once", async () => {
    renderEditor();
    fireEvent.click(screen.getByRole("button", { name: "card s2" }));
    fireEvent.keyDown(screen.getByRole("button", { name: "Step actions" }), { key: "Enter" });
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove step" }));

    expect(screen.queryByRole("button", { name: "card s2" })).not.toBeInTheDocument();
    expect(jest.mocked(showUndoToast).mock.calls[0][0].message).toBe("Step removed");

    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(push).toHaveBeenCalledWith("/automations"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    const saved = jest.mocked(actions.saveAutomationDraftAction).mock.calls[0][0];
    expect(saved.id).toBe("a1");
    expect(JSON.stringify(saved.request.definition)).not.toContain('"s2"');
  });

  it("saves a draft by itself shortly after a change, and says Saved", async () => {
    renderEditor();
    fireEvent.click(screen.getByRole("button", { name: "card s1" }));
    fireEvent.keyDown(screen.getByRole("button", { name: "Step actions" }), { key: "Enter" });
    fireEvent.click(await screen.findByRole("menuitem", { name: "Skip for now" }));
    expect(screen.getByTestId("save-state")).toHaveTextContent("Saving…");

    await waitFor(() => expect(actions.saveAutomationDraftAction).toHaveBeenCalled(), { timeout: 3000 });
    expect(jest.mocked(actions.saveAutomationDraftAction).mock.calls[0][0].request.definition.steps[0].skipped).toBe(true);
    await waitFor(() => expect(screen.getByTestId("save-state")).toHaveTextContent("Saved"));
    expect(push).not.toHaveBeenCalled();
  });

  it("renames in the header and saves the name by itself", async () => {
    renderEditor();
    fireEvent.click(screen.getByRole("button", { name: "Rename Long time off approval" }));
    const field = screen.getByRole("textbox", { name: "Name" });
    fireEvent.change(field, { target: { value: "Long leave approval" } });
    fireEvent.keyDown(field, { key: "Enter" });
    await waitFor(() => expect(actions.saveAutomationDraftAction).toHaveBeenCalled(), { timeout: 3000 });
    expect(jest.mocked(actions.saveAutomationDraftAction).mock.calls[0][0].request.name).toBe("Long leave approval");
  });
});

describe("AutomationEditor — changes kept on a live one", () => {
  const active = { ...automation, status: "ACTIVE" as const, versionNo: 1 };

  it("keeps a change beside the live version, says it is not live yet, and Discard drops it", async () => {
    jest.mocked(actions.saveAutomationDraftAction).mockResolvedValue(ok(active));
    jest.mocked(actions.discardAutomationChangesAction).mockResolvedValue(ok(active));
    renderEditor({ automation: active, editOnLoad: true });
    expect(screen.getByRole("button", { name: "Turn off" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "card s1" }));
    fireEvent.keyDown(screen.getByRole("button", { name: "Step actions" }), { key: "Enter" });
    fireEvent.click(await screen.findByRole("menuitem", { name: "Skip for now" }));

    await waitFor(() => expect(actions.saveAutomationDraftAction).toHaveBeenCalled(), { timeout: 3000 });
    await waitFor(() => expect(screen.getByTestId("save-state")).toHaveTextContent("Changes not live yet · Saved"));
    expect(actions.saveAutomationAction).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Discard" }));
    await waitFor(() => expect(actions.discardAutomationChangesAction).toHaveBeenCalledWith("a1"));
    await waitFor(() => expect(screen.getByRole("button", { name: "Turn off" })).toBeInTheDocument());
    expect(screen.queryByRole("button", { name: "Discard" })).not.toBeInTheDocument();
    expect(showUndoToast).toHaveBeenCalledWith(expect.objectContaining({ message: "Changes discarded" }));
  });

  it("publishes the kept changes with Save changes", async () => {
    const kept = { ...definition, steps: [{ ...definition.steps[0], skipped: true }] };
    jest.mocked(actions.saveAutomationAction).mockResolvedValue(
      ok({ automation: { ...active, versionNo: 2, definition: kept }, movedRuns: 0, keptRuns: 0 }),
    );
    const draft = { name: automation.name, description: "", icon: null, definition: kept };
    const live = { ...draft, definition };
    renderEditor({ automation: { ...active, pendingDefinition: kept }, draft, baseline: live, persisted: draft, editOnLoad: true });
    expect(screen.getByTestId("save-state")).toHaveTextContent("Changes not live yet · Saved");

    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(actions.saveAutomationAction).toHaveBeenCalled());
    expect(jest.mocked(actions.saveAutomationAction).mock.calls[0][0].request.definition).toEqual(kept);
    await waitFor(() => expect(screen.getByRole("button", { name: "Turn off" })).toBeInTheDocument());
    expect(actions.saveAutomationDraftAction).not.toHaveBeenCalled();
  });
});

describe("AutomationEditor — the test run", () => {
  it("expands the test run into its dialog without a new window, keeping the pick and the result", () => {
    (globalThis as { testRunMounts?: number }).testRunMounts = 0;
    renderEditor({ tool: "test" });
    expect(screen.getByText("test run window")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "toggle test size" }));
    expect(screen.getByText("test run expanded")).toBeInTheDocument();
    expect((globalThis as { testRunMounts?: number }).testRunMounts).toBe(1);
  });
});

describe("AutomationEditor — read mode", () => {
  it("opens an active automation read only, with Edit, and switches to editing", () => {
    renderEditor({ automation: { ...automation, status: "ACTIVE" } });
    expect(screen.queryByRole("button", { name: "Save changes" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add a step" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    // Nothing is kept beside the live version yet, so there is nothing to save.
    expect(screen.queryByRole("button", { name: "Save changes" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Turn off" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add a step" })).toBeInTheDocument();
    expect(screen.getByText("This flow is on. Your changes go live for runs that start after you save them.")).toBeInTheDocument();
  });

  it("does not call a paused automation on while it is edited", () => {
    renderEditor({ automation: { ...automation, status: "PAUSED" } });
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    expect(screen.queryByText(/This automation is on/)).not.toBeInTheDocument();
    expect(
      screen.getByText("This flow is paused. Your changes go live for runs that start after it is turned on again."),
    ).toBeInTheDocument();
  });

  it("keeps a system automation read only, with its banner and no Edit", () => {
    renderEditor({ automation: { ...automation, status: "ACTIVE", origin: "SYSTEM" } });
    expect(screen.getByText("noddo keeps this flow. You can see it, not change it.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Edit" })).not.toBeInTheDocument();
  });
});

describe("AutomationEditor — Split by a condition", () => {
  it("adds a split from the Add a step list, with Path 1 named and Anyone else", async () => {
    const draft = { name: automation.name, description: "", icon: null, definition };
    render(
      <TooltipProvider>
        <AutomationEditor
          initial={{ automation, draft, baseline: draft, persisted: draft, tool: "add", selectedStepId: null, runId: null, aiPrompt: null, turnOnOnLoad: false }}
          catalog={partialMock<AutomationCatalog>({ actions: ["NOTIFY", "SPLIT"] })}
          canManage
        />
      </TooltipProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Split by a condition" }));
    expect(screen.getByText("card s3")).toBeInTheDocument();
    expect(screen.getByTestId("step-fields")).toHaveTextContent("fields s3");

    fireEvent.click(screen.getAllByRole("button", { name: "Close" })[0]);
    await waitFor(() => expect(actions.saveAutomationDraftAction).toHaveBeenCalled());
    const saved = jest.mocked(actions.saveAutomationDraftAction).mock.calls.at(-1)![0];
    const split = JSON.stringify(saved.request.definition);
    expect(split).toContain('"type":"SPLIT"');
    expect(split).toContain('"name":"Path 1"');
  });

  it("names the path without a condition on the card when a turn-on is held", async () => {
    const split: StepSpec = {
      ...newStep("s1", "SPLIT"),
      question: "Which office are they in?",
      paths: [
        { id: "p1", name: "Warsaw", condition: { filters: [{ field: "sys:office", op: "eq", value: "o1" }], excludeUserIds: [] }, steps: [] },
        { id: "p2", name: "Vilnius", condition: null, steps: [] },
      ],
    };
    runCheck.mockResolvedValue(check({ problems: [{ stepId: "s1", field: "paths", code: "AU00001", message: "" }] }));
    const draft = { name: automation.name, description: "", icon: null, definition: { ...definition, steps: [split] } };
    renderEditor({ automation: { ...automation, definition: draft.definition }, draft, baseline: draft });
    fireEvent.click(screen.getByRole("button", { name: "Turn on" }));
    expect(await screen.findByText("Add a condition to Vilnius")).toBeInTheDocument();
  });
});

describe("AutomationEditor — noddo AI", () => {
  it("empties the box once a change is asked for, so the next one starts blank", async () => {
    jest.mocked(noddoAiDraft).mockResolvedValue({ kind: "cantDo", message: "Not here", definition, changedSteps: 0 });
    renderEditor({ tool: "ai" });
    const box = screen.getByRole("textbox", { name: "Ask noddo AI for a change" });
    fireEvent.change(box, { target: { value: "add a step that tells the manager" } });
    fireEvent.keyDown(box, { key: "Enter" });
    expect(await screen.findByText("Not here")).toBeInTheDocument();
    expect(box).toHaveValue("");
  });
});
