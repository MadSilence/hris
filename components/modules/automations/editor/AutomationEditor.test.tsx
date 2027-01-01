import { toast } from "sonner";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { TooltipProvider } from "@/components/desact/tooltip";
import { ActionStatus } from "@/components/models/ActionStatus";
import { newStep, type InsertTarget } from "@/components/modules/automations/model/tree";
import type { ActionResult } from "@/lib/errors/withActionError";
import type { Automation, AutomationCatalog, AutomationCheck, AutomationDefinition, StepSpec } from "@/models/automations";
import { partialMock } from "@/test/types";
import * as actions from "@/components/modules/automations/actions/automationActions";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { showUndoToast } from "@/lib/feedback/undoToast";
import { AutomationEditor, type AutomationEditorInitial } from "./AutomationEditor";
import { draftInEditorAction } from "./ai/noddoAiActions";

const push = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace: jest.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
jest.mock("@/components/providers/CompanyDataProvider/CompanyDataProvider", () => ({
  useCompanyData: () => ({ company: { name: "Acme" } }),
}));
jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: jest.fn() }));
jest.mock("@/components/clients/apiClient", () => ({ internalApiClient: { get: jest.fn() } }));
jest.mock("@/lib/feedback/undoToast", () => ({ showUndoToast: jest.fn() }));
jest.mock("sonner", () => ({ toast: { success: jest.fn(), error: jest.fn(), dismiss: jest.fn() } }));
jest.mock("@/components/modules/automations/actions/automationActions", () => ({
  createAutomationAction: jest.fn(),
  saveAutomationDraftAction: jest.fn(),
  discardAutomationChangesAction: jest.fn(),
  renameAutomationAction: jest.fn(),
  saveAutomationAction: jest.fn(),
}));

const runCheck = jest.fn<Promise<AutomationCheck>, [unknown]>();
jest.mock("@/components/modules/automations/hooks", () => ({
  useInvalidateAutomations: () => jest.fn(),
  useAutomationCheck: () => ({ mutateAsync: (input: unknown) => runCheck(input) }),
  useAutomationMutation: <I, O>(action: (input: I) => Promise<ActionResult<O>>) => ({
      isPending: false,
      mutateAsync: async (input: I) => {
        const result = await action(input);
        return unwrapAction(result);
      },
  }),
}));

// The other parts' windows, as stand-ins: what they are handed is what is under test here.
jest.mock("./seams", () => ({
  useAutomationWords: () => ({
    triggerTitle: (trigger: { event?: string }) => (trigger.event === "TASK_COMPLETED" ? "A task is completed" : "Time off is requested"),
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
  TriggerList: ({ onPick }: { onPick: (trigger: unknown) => void }) => (
    <button type="button" onClick={() => onPick({ type: "EVENT", event: "TASK_COMPLETED" })}>another trigger</button>
  ),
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
  useVersionWords: jest.requireActual<typeof import("@/components/modules/automations/runs/VersionsWindow")>("@/components/modules/automations/runs/VersionsWindow").useVersionWords,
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
jest.mock("./ai/noddoAiActions", () => ({ draftInEditorAction: jest.fn() }));
jest.mock("./canvas/AutomationCanvas", () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { allSteps } = require("@/components/modules/automations/model/tree") as typeof import("@/components/modules/automations/model/tree");
  return {
  AutomationCanvas: (props: {
    definition: AutomationDefinition;
    needs: Map<string | null, string>;
    onSelectStep: (id: string) => void;
    onOpenAddStep: (target: InsertTarget | null) => void;
  }) => (
    <ul>
      <li>
        <button type="button" onClick={() => props.onOpenAddStep({ kind: "branchStart", stepId: "s1", branchKey: "declined" })}>add on declined</button>
        <button type="button" onClick={() => props.onOpenAddStep({ kind: "after", stepId: "s2" })}>all steps after s2</button>
      </li>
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
  editVersion: "e1",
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
const catalog = partialMock<AutomationCatalog>({ processTemplates: [], actions: ["NOTIFY", "SEND_EMAIL", "REQUEST_APPROVAL"] });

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
  jest.mocked(holdWithUndo).mockReset().mockResolvedValue(true);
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
    expect(holdWithUndo).not.toHaveBeenCalled();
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
      expect(holdWithUndo).toHaveBeenCalledWith(
        expect.objectContaining({
          kind: "AUTOMATION_TURN_ON",
          targetId: "a1",
          payload: { backfill: "ALL", confirmVolume: false },
          message: "Flow turned on",
        }),
      ),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(screen.getByRole("button", { name: "Turn off" })).toBeInTheDocument();

    // Undone, it was never on.
    act(() => jest.mocked(holdWithUndo).mock.calls[0][0].onUndone?.());
    expect(screen.getByRole("button", { name: "Turn on" })).toBeInTheDocument();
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

describe("AutomationEditor — a name nobody typed", () => {
  const named = (name: string, status: Automation["status"] = "DRAFT") => {
    const draft = { name, description: "", icon: null, definition };
    renderEditor({ automation: { ...automation, name, status }, draft, baseline: draft, persisted: draft, tool: "trigger", editOnLoad: true });
  };

  it("goes on following the trigger after it was saved", () => {
    named("Time off is requested");
    fireEvent.click(screen.getByRole("button", { name: "another trigger" }));
    expect(screen.getAllByText("A task is completed")[0]).toBeInTheDocument();
    expect(screen.queryByText("Time off is requested")).not.toBeInTheDocument();
  });

  it("stays as typed", () => {
    named("Long time off approval");
    fireEvent.click(screen.getByRole("button", { name: "another trigger" }));
    expect(screen.getAllByText("Long time off approval")[0]).toBeInTheDocument();
  });

  it("changes on a live one only with the version that is saved", async () => {
    jest.mocked(actions.saveAutomationAction).mockResolvedValue(
      ok({ automation: { ...automation, name: "Time off is requested", status: "ACTIVE" } }) as never);
    jest.mocked(actions.renameAutomationAction).mockResolvedValue(ok({ ...automation, name: "A task is completed", status: "ACTIVE" }));
    named("Time off is requested", "ACTIVE");
    fireEvent.click(screen.getByRole("button", { name: "another trigger" }));
    expect(screen.getAllByText("Time off is requested")[0]).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(actions.renameAutomationAction).toHaveBeenCalledWith(
      expect.objectContaining({ request: expect.objectContaining({ name: "A task is completed" }) })));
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

describe("AutomationEditor — two people in one automation", () => {
  const rename = (to: string) => {
    fireEvent.click(screen.getByRole("button", { name: /^Rename / }));
    const field = screen.getByRole("textbox", { name: "Name" });
    fireEvent.change(field, { target: { value: to } });
    fireEvent.keyDown(field, { key: "Enter" });
  };

  it("sends the version of its own last save, so it never refuses itself", async () => {
    jest.mocked(actions.saveAutomationDraftAction)
      .mockResolvedValueOnce(ok({ ...automation, editVersion: "e2" }))
      .mockResolvedValueOnce(ok({ ...automation, editVersion: "e3" }));
    renderEditor();
    rename("First");
    await waitFor(() => expect(actions.saveAutomationDraftAction).toHaveBeenCalledTimes(1), { timeout: 3000 });
    rename("Second");
    await waitFor(() => expect(actions.saveAutomationDraftAction).toHaveBeenCalledTimes(2), { timeout: 3000 });
    const versions = jest.mocked(actions.saveAutomationDraftAction).mock.calls.map(([input]) => input.request.editVersion);
    expect(versions).toEqual(["e1", "e2"]);
  });

  it("stops saving over somebody else's change, keeps what is on screen, and offers Reload", async () => {
    jest.mocked(actions.saveAutomationDraftAction).mockResolvedValue({
      status: ActionStatus.ERROR,
      code: "E00409",
      errorMessage: "Somebody else changed this.",
    });
    renderEditor();
    rename("Mine");
    expect(await screen.findByText(/^Somebody else changed this automation/, undefined, { timeout: 3000 })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reload" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Rename Mine" })).toBeInTheDocument();
    rename("Mine again");
    await new Promise((done) => setTimeout(done, 1000));
    expect(actions.saveAutomationDraftAction).toHaveBeenCalledTimes(1);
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

  it("publishes the kept changes with Save", async () => {
    const kept = { ...definition, steps: [{ ...definition.steps[0], skipped: true }] };
    jest.mocked(actions.saveAutomationAction).mockResolvedValue(
      ok({ automation: { ...active, versionNo: 2, definition: kept } }),
    );
    const draft = { name: automation.name, description: "", icon: null, definition: kept };
    const live = { ...draft, definition };
    renderEditor({ automation: { ...active, pendingDefinition: kept }, draft, baseline: live, persisted: draft, editOnLoad: true });
    expect(screen.getByTestId("save-state")).toHaveTextContent("Changes not live yet · Saved");

    fireEvent.click(screen.getByRole("button", { name: "Save" }));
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
    expect(screen.queryByRole("button", { name: "Save" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add a step" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    // Nothing is kept beside the live version yet, so there is nothing to save.
    expect(screen.queryByRole("button", { name: "Save" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Turn off" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add a step" })).toBeInTheDocument();
    expect(screen.getByText("This flow is on. Your changes go live for runs that start after you save them.")).toBeInTheDocument();
  });

  it("does not call a paused automation on while it is edited", () => {
    renderEditor({ automation: { ...automation, status: "PAUSED" } });
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    expect(screen.queryByText(/This automation is on/)).not.toBeInTheDocument();
    expect(
      screen.getByText("This flow is off. Changes apply once it’s turned on again."),
    ).toBeInTheDocument();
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

  it.each([
    ["add on declined", ["s3", "s2"]],
    ["all steps after s2", ["s2", "s3"]],
  ])("adds the step where it was asked for, whatever is selected: %s", async (press, declined) => {
    const draft = { name: automation.name, description: "", icon: null, definition };
    render(
      <TooltipProvider>
        <AutomationEditor
          initial={{ automation, draft, baseline: draft, persisted: draft, tool: null, selectedStepId: "s1", runId: null, aiPrompt: null, turnOnOnLoad: false }}
          catalog={partialMock<AutomationCatalog>({ actions: ["NOTIFY", "SPLIT"] })}
          canManage
        />
      </TooltipProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: press }));
    fireEvent.click(screen.getByRole("button", { name: "Send a notification" }));

    await waitFor(() => expect(actions.saveAutomationDraftAction).toHaveBeenCalled(), { timeout: 3000 });
    const saved = jest.mocked(actions.saveAutomationDraftAction).mock.calls.at(-1)![0].request.definition;
    expect(saved?.steps[0].approved).toEqual([]);
    expect(saved?.steps[0].declined?.map((s) => s.id)).toEqual(declined);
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

const drafted = (steps: StepSpec[], message: string, outcome: "draft" | "cantDo" = "draft") => ({
  kind: "drafted" as const,
  conversationId: "c1",
  draft: { outcome, name: "Flow", message, definition: { ...definition, steps }, check: null },
});

describe("AutomationEditor — noddo AI", () => {
  const ask = async (text: string) => {
    const box = screen.getByRole("textbox", { name: "Ask noddo AI for a change" });
    fireEvent.change(box, { target: { value: text } });
    await act(async () => {
      fireEvent.keyDown(box, { key: "Enter" });
    });
    return box;
  };

  it("empties the box once a change is asked for, so the next one starts blank", async () => {
    jest.mocked(draftInEditorAction).mockResolvedValue(drafted(definition.steps, "Not here", "cantDo"));
    renderEditor({ tool: "ai" });
    const box = await ask("add a step that tells the manager");
    expect(await screen.findByText("Not here")).toBeInTheDocument();
    expect(box).toHaveValue("");
    // Nothing changed, so there is nothing to take back.
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
  });

  it("undoes an answer only while nothing was changed after it, so an older one never takes a later one along", async () => {
    const base = [newStep("s1", "NOTIFY"), newStep("s2", "NOTIFY")];
    const one = [...base, newStep("s3", "NOTIFY")];
    const two = [...one, newStep("s4", "NOTIFY")];
    jest.mocked(draftInEditorAction).mockResolvedValueOnce(drafted(one, "First")).mockResolvedValueOnce(drafted(two, "Second"));
    renderEditor({ tool: "ai", draft: { name: automation.name, description: "", icon: null, definition: { ...definition, steps: base } } });
    await ask("tell somebody");
    expect(screen.getAllByRole("button", { name: "Undo" })).toHaveLength(1);
    await ask("tell somebody else");
    expect(screen.getByRole("button", { name: "card s4" })).toBeInTheDocument();
    // Only the second answer can be undone, and then the first.
    expect(screen.getAllByRole("button", { name: "Undo" })).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(screen.queryByRole("button", { name: "card s4" })).toBeNull();
    expect(screen.getByRole("button", { name: "card s3" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(screen.queryByRole("button", { name: "card s3" })).toBeNull();
  });

  it("takes an answer that changes only what starts the flow or who it runs for, says so, and undoes it", async () => {
    const filters = [{ field: "sys:office", op: "eq" as const, value: "o1" }];
    const answer = drafted(definition.steps, "It now runs for Warsaw");
    answer.draft.definition = {
      ...definition,
      trigger: { type: "EVENT", event: "PROCESS_COMPLETED" },
      conditions: { filters, excludeUserIds: [] },
    };
    jest.mocked(draftInEditorAction).mockResolvedValue(answer);
    renderEditor({ tool: "ai" });
    await ask("run it when a process is completed, for Warsaw");
    expect(screen.getByText("Changed what starts it · Changed who it runs for")).toBeInTheDocument();

    const saved = () => jest.mocked(actions.saveAutomationDraftAction).mock.calls.at(-1)![0].request.definition;
    await waitFor(() => expect(saved()).toEqual(answer.draft.definition), { timeout: 3000 });

    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    await waitFor(() => expect(saved()).toEqual(definition), { timeout: 3000 });
  });

  it("shows it is working until the answer comes", async () => {
    let answer: (reply: ReturnType<typeof drafted>) => void = () => undefined;
    jest.mocked(draftInEditorAction).mockReturnValue(new Promise((resolve) => (answer = resolve)));
    renderEditor({ tool: "ai" });
    await ask("tell somebody");
    expect(screen.getByRole("button", { name: "Send" })).toHaveAttribute("aria-busy", "true");
    await act(async () => answer(drafted(definition.steps, "Done")));
    expect(screen.getByRole("button", { name: "Send" })).not.toHaveAttribute("aria-busy");
  });

  it("offers no file, since its drafting reads none", () => {
    renderEditor({ tool: "ai" });
    expect(screen.queryByRole("button", { name: "Attach a file" })).toBeNull();
  });
});

describe("AutomationEditor — Undo of a removed step", () => {
  const remove = async (id: string) => {
    fireEvent.click(screen.getByRole("button", { name: `card ${id}` }));
    fireEvent.keyDown(screen.getByRole("button", { name: "Step actions" }), { key: "Enter" });
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove step" }));
  };
  const steps = [newStep("s1", "NOTIFY"), newStep("s2", "NOTIFY"), newStep("s3", "NOTIFY")];
  const draft = { name: automation.name, description: "", icon: null, definition: { ...definition, steps } };

  it("puts the step back", async () => {
    jest.mocked(showUndoToast).mockReset().mockReturnValue("t1");
    renderEditor({ draft });
    await remove("s2");
    act(() => void jest.mocked(showUndoToast).mock.calls[0][0].onUndo());
    expect(screen.getByRole("button", { name: "card s2" })).toBeInTheDocument();
  });

  it("is withdrawn by the next change, which it would have cost", async () => {
    jest.mocked(showUndoToast).mockReset().mockReturnValueOnce("t1").mockReturnValueOnce("t2");
    renderEditor({ draft });
    await remove("s2");
    expect(toast.dismiss).not.toHaveBeenCalledWith("t1");
    await remove("s3");
    expect(toast.dismiss).toHaveBeenCalledWith("t1");
    act(() => void jest.mocked(showUndoToast).mock.calls[0][0].onUndo());
    expect(screen.queryByRole("button", { name: "card s3" })).toBeNull();
    expect(screen.queryByRole("button", { name: "card s2" })).toBeNull();
  });
});
