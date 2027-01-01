"use client";

import { isSavedElsewhere } from "@/lib/errors/savedElsewhere";
import * as React from "react";
import { FormPlaceContext } from "@/components/modules/forms/shared";
import { hasConditions } from "@/models/segment/Segment";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Layers01Icon } from "@hugeicons/core-free-icons";
import { useScrollFade } from "@/components/ui/ScrollFade";
import { Button } from "@/components/desact/button";
import { useUnsavedChangesGuard } from "@/components/hooks/useUnsavedChangesGuard";
import { useCompanyData } from "@/components/providers/CompanyDataProvider/CompanyDataProvider";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { showUndoToast } from "@/lib/feedback/undoToast";
import { explain } from "@/lib/feedback/explainToast";
import { showError } from "@/lib/errors/errorToast";
import type { ActionResult } from "@/lib/errors/withActionError";
import { internalApiClient } from "@/components/clients/apiClient";
import { isFallbackErrorMessage, messageForError } from "@/lib/errors/errorMessages";
import { useShortDates } from "@/lib/date";
import { STEP_TYPE_ICONS, stoppedByItself } from "@/components/modules/automations/shared";
import {
  createAutomationAction,
  discardAutomationChangesAction,
  renameAutomationAction,
  saveAutomationAction,
  saveAutomationDraftAction,
} from "@/components/modules/automations/actions/automationActions";
import { useAutomationCheck, useAutomationMutation, useInvalidateAutomations } from "@/components/modules/automations/hooks";
import {
  duplicateStep,
  findStep,
  insertStep,
  moveStep,
  moveStepAfter,
  newStep,
  newStepId,
  numbers,
  removeStep,
  updateStep,
  type InsertTarget,
} from "@/components/modules/automations/model/tree";
import type {
  Automation,
  AutomationCatalog,
  AutomationCheck,
  AutomationDefinition,
  AutomationRun,
  AutomationStepType,
  AutomationVersion,
  BackfillChoice,
  InFlightChoice,
  RecipientKind,
  RecipientSpec,
  StepSpec,
  TriggerSpec,
} from "@/models/automations";
import { AutomationCanvas, type CanvasInsets, type WindowSpan } from "./canvas/AutomationCanvas";
import { AiComposer, AiWindow } from "./ai/AiWindow";
import { noddoAiDraft, type AiTurn } from "./ai/noddoAiDraft";
import { useChatEcho } from "@/components/modules/assistant";
import { RunsGoingDialog } from "./dialogs/RunsGoingDialog";
import { TurnOnDialog, type WaitingKind } from "./dialogs/TurnOnDialog";
import { CanvasBanner } from "./frame/CanvasBanner";
import { EditorHeader, type SaveState } from "./frame/EditorHeader";
import { SentenceCard } from "./frame/SentenceCard";
import { ToolBlock, ToolWindowFrame, type BlockTool, type ToolId } from "./frame/ToolBlock";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import {
  RunHistoryWindow,
  RunWindow,
  StepFields,
  TestRunBar,
  TestRunWindow,
  TriggerFields,
  TriggerList,
  VersionsWindow,
  WhoItRunsFor,
  useAutomationWords,
  choiceOf,
} from "./seams";
import { usePathName } from "@/components/modules/automations/settings/words/usePathName";
import {
  autosaveSteps,
  countsRequests,
  editedStepIds,
  headerButtons,
  firingOverVolume,
  needsKey,
  nextProblem,
  notConnectedSteps,
  opensReadOnly,
  problemsByStep,
  runCardStates,
  sameDefinition,
  sameMeta,
  turnOnNext,
  type CardCommand,
  type EditorDraft,
  type HeaderButton,
} from "./state/editorLogic";
import { AddStepHint, AddStepWindow } from "./windows/AddStepWindow";
import { StepSettingsWindow } from "./windows/StepSettingsWindow";
import { WhoSeesWhat } from "./windows/WhoSeesWhat";

/** What already waits as an automation is turned on, in its trigger's words. */
const waitingKindOf = (definition: AutomationDefinition): WaitingKind => {
  const trigger = definition.trigger;
  if (!trigger) return "cases";
  if (countsRequests(definition)) return "requests";
  switch (trigger.type) {
    case "PERSON_HIRED":
      return "hires";
    case "DATE_OFFSET":
      return "dates";
    case "JOINS_SEGMENT":
      return "people";
    default:
      return "cases";
  }
};

export type AutomationEditorInitial = {
  automation: Automation | null;
  draft: EditorDraft;
  /** What is live: a live automation's current version; otherwise what the server holds. */
  baseline: EditorDraft;
  /** What the server holds — a live one's kept changes included; for a new one, what it opened with. */
  persisted: EditorDraft;
  tool: ToolId | null;
  selectedStepId: string | null;
  runId: string | null;
  aiPrompt: string | null;
  turnOnOnLoad: boolean;
  editOnLoad?: boolean;
  /** Opened from a draft card in the chat: noddo AI goes on with that conversation. */
  fromChat?: string | null;
};

type Selection = { kind: "step"; id: string } | { kind: "trigger" } | null;

type SaveOutcome = "saved" | "dialog" | "held" | "failed";

const TOOL_W: Record<ToolId, number> = {
  ai: 400,
  add: 320,
  who: 320,
  runs: 320,
  versions: 320,
  trigger: 320,
  test: 0,
};
const EDGE = 16;
const BLOCK_W = 52;
const SENTENCE_TOP = 24;
/** The bar over the canvas while the test run is open, and the gap under it. */
const TEST_BAR_ROOM = 52 + 12;
const RIGHT_W = 340;
/** The zoom control's offset from the bottom, its height and the gap above it: where the right windows end. */
const ZOOM_ROOM = 24 + 42 + 16;

/**
 * The automation editor. The definition lives here until it is saved; positions on the canvas are computed, never
 * stored.
 */
export const AutomationEditor: React.FC<{
  initial: AutomationEditorInitial;
  catalog: AutomationCatalog;
  canManage: boolean;
}> = ({ initial, catalog, canManage }) => {
  const t = useTranslations("automationsEditor");
  const tShared = useTranslations("automations");
  const pathName = usePathName();
  /** "Who will hear from it": the backend names them by code ("MANAGER", "ROLE:<id>"); said in words here, as the
   *  sentence says them ("Their manager and Admin"). */
  const audienceWords = (codes: string[]): string[] => {
    const specs = codes.map((code): RecipientSpec => {
      const [kind, id] = code.split(":");
      if (kind === "ROLE") return { kind: "ROLE", roleId: id ?? null };
      if (kind === "USER") return { kind: "USER", userId: id ?? null };
      return { kind: kind as RecipientKind };
    });
    const said = words.recipients(specs);
    return said ? [said.charAt(0).toLocaleUpperCase() + said.slice(1)] : [];
  };
  /** The trigger settings window's title: the event's own name from the list ("A related date comes up"), which stays
   *  the same while the fields under it change */
  const triggerName = (trigger: TriggerSpec): string => {
    const key = choiceOf(trigger);
    // The process trigger's window reads "Process is completed"; the list keeps "A process is completed".
    if (key === "PROCESS_COMPLETED") return t("settings.processTrigger");
    return key ? tShared(`trigger.${key}`) : words.triggerTitle(trigger);
  };
  const router = useRouter();
  const shortDates = useShortDates();
  const { company } = useCompanyData();

  // ── what is being edited ─────────────────────────────────────────────────────────────────
  const [automation, setAutomation] = React.useState<Automation | null>(initial.automation);
  const [draft, setDraft] = React.useState<EditorDraft>(initial.draft);
  const [baseline, setBaseline] = React.useState<EditorDraft>(initial.baseline);
  const [editing, setEditing] = React.useState(Boolean(initial.editOnLoad));
  const id = automation?.id ?? null;
  const status = automation?.status ?? "DRAFT";
  const stopped = automation ? stoppedByItself(automation) : false;
  const definition = draft.definition;
  const words = useAutomationWords(definition);
  /** The name once the trigger is `to`: one nobody typed says what starts the automation, and goes on saying it. */
  const nameAfter = (name: string, from: TriggerSpec | null, to: TriggerSpec | null): string => {
    const suggested = [tShared("unnamed"), from ? words.triggerTitle(from) : ""];
    return to && name.trim() && suggested.includes(name.trim()) ? words.triggerTitle(to) : name;
  };
  const nameAfterRef = React.useRef(nameAfter);
  nameAfterRef.current = nameAfter;
  const setDefinition = React.useCallback(
    (next: AutomationDefinition | ((d: AutomationDefinition) => AutomationDefinition)) =>
      setDraft((d) => {
        const changed = typeof next === "function" ? next(d.definition) : next;
        // A live one keeps the name of the version that runs until its changes are saved.
        const isDraft = (automationRef.current?.status ?? "DRAFT") === "DRAFT";
        return {
          ...d,
          name: isDraft ? nameAfterRef.current(d.name, d.definition.trigger, changed.trigger) : d.name,
          definition: changed,
        };
      }),
    [],
  );

  const [persisted, setPersistedState] = React.useState<EditorDraft>(initial.persisted);
  // Read by saves that run after a render: the latest of each, not the one the closure saw.
  const draftRef = React.useRef(draft);
  draftRef.current = draft;
  const persistedRef = React.useRef(persisted);
  const setPersisted = React.useCallback((next: EditorDraft) => {
    persistedRef.current = next;
    setPersistedState(next);
  }, []);
  const automationRef = React.useRef(automation);
  automationRef.current = automation;
  const baselineRef = React.useRef(baseline);
  baselineRef.current = baseline;

  /** On a live automation: the definition differs from its current version. */
  const definitionChanged = !sameDefinition(draft.definition, baseline.definition);
  /** The name suggested from what starts it, until one is typed. */
  const suggestedName = definition.trigger ? words.triggerTitle(definition.trigger) : "";
  const displayName = draft.name.trim() || suggestedName || tShared("unnamed");

  // ── the windows ──────────────────────────────────────────────────────────────────────────
  const [selection, setSelection] = React.useState<Selection>(
    initial.selectedStepId ? { kind: "step", id: initial.selectedStepId } : null,
  );
  const [tool, setTool] = React.useState<ToolId | null>(initial.tool);
  const [runId, setRunId] = React.useState<string | null>(initial.runId);
  const [run, setRun] = React.useState<AutomationRun | null>(null);
  const [version, setVersion] = React.useState<AutomationVersion | null>(null);
  const [testExpanded, setTestExpanded] = React.useState(false);
  /** The test run opens in the right window, where step settings open. */
  const [testOpen, setTestOpen] = React.useState(initial.tool === "test");
  const [paletteDrag, setPaletteDrag] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [announcement, setAnnouncement] = React.useState<string | null>(null);

  /** Read mode of the automation itself; looking at an old version is read only on top of it. */
  const readModeOwn =
    !canManage || status === "ARCHIVED" || (opensReadOnly(status) && !editing);
  const readMode = readModeOwn || version !== null;
  const shown = version?.definition ?? definition;

  // ── the check: missing details, the turn-on numbers, Who sees what ───────────────────────
  const checkMutation = useAutomationCheck();
  const checkAsync = checkMutation.mutateAsync;
  const [check, setCheck] = React.useState<AutomationCheck | null>(null);
  const [checking, setChecking] = React.useState(false);
  const checkSeq = React.useRef(0);
  const runCheck = React.useCallback(
    async (d: AutomationDefinition): Promise<AutomationCheck> => {
      const seq = ++checkSeq.current;
      setChecking(true);
      try {
        const result = await checkAsync({ automationId: id, definition: d });
        if (seq === checkSeq.current) setCheck(result);
        return result;
      } finally {
        if (seq === checkSeq.current) setChecking(false);
      }
    },
    [checkAsync, id],
  );
  React.useEffect(() => {
    if (!shown.trigger) {
      setCheck(null);
      return;
    }
    const timer = window.setTimeout(() => void runCheck(shown).catch(() => undefined), 500);
    return () => window.clearTimeout(timer);
  }, [shown, runCheck]);

  /** Shown once a Turn on (or a save of a live automation) was held for them; they clear as they are fixed. */
  const [problemsFor, setProblemsFor] = React.useState<"turnOn" | "save" | null>(null);
  const problems = React.useMemo(
    () => (problemsFor && check ? check.problems : []),
    [problemsFor, check],
  );
  const byStep = React.useMemo(() => problemsByStep(definition, problems), [definition, problems]);
  /** The split paths with no condition while a split's paths are a problem, as `<stepId>:<pathKey>`. */
  const pathErrors = React.useMemo(() => {
    const out = new Set<string>();
    byStep.forEach((list, stepId) => {
      const step = findStep(definition, stepId);
      if (step?.type !== "SPLIT" || !list.some((p) => p.field === "paths")) return;
      (step.paths ?? []).forEach((p) => {
        if (!hasConditions(p.condition)) out.add(`${step.id}:${p.id}`);
      });
    });
    return out;
  }, [byStep, definition]);
  const needs = React.useMemo(() => {
    const out = new Map<string | null, string>();
    byStep.forEach((list, stepId) => {
      const step = findStep(definition, stepId);
      // "Add a condition to Vilnius" — the first path that has none, by its name.
      const index = (step?.paths ?? []).findIndex((p) => pathErrors.has(`${stepId}:${p.id}`));
      if (step && index >= 0) {
        const path = step.paths![index];
        out.set(stepId, t("needs.pathCondition", { path: pathName(path.name, index) }));
        return;
      }
      out.set(stepId, t(`needs.${needsKey(list[0], step)}`));
    });
    return out;
  }, [byStep, definition, t, pathName, pathErrors]);
  React.useEffect(() => {
    if (problemsFor && check && check.problems.length === 0) setProblemsFor(null);
  }, [problemsFor, check]);

  const edited = React.useMemo(
    () =>
      !readMode && (status === "ACTIVE" || status === "PAUSED")
        ? editedStepIds(baseline.definition, definition)
        : new Set<string>(),
    [readMode, status, baseline.definition, definition],
  );
  const runStates = React.useMemo(
    () => (runId ? runCardStates(run, shown) : null),
    [runId, run, shown],
  );

  // ── selecting and the windows ────────────────────────────────────────────────────────────
  const selectStep = React.useCallback((stepId: string) => {
    setSelection({ kind: "step", id: stepId });
    setRunId(null);
    setRun(null);
    setTestOpen(false);
  }, []);
  const selectTrigger = React.useCallback(() => {
    setSelection({ kind: "trigger" });
    setRunId(null);
    setRun(null);
    setTestOpen(false);
    if (!readMode) setTool("trigger");
  }, [readMode]);
  const deselect = React.useCallback(() => {
    setSelection(null);
    setMenuOpen(false);
  }, []);
  const toggleTool = (next: BlockTool) => {
    // An automation never saved has no runs: the button says so rather than greying out.
    if (next === "runs" && !id) {
      explain(t("toasts.noRunsYet"));
      return;
    }
    setTool((current) => (current === next ? null : next));
  };
  /** The place "Add a step" was pressed at — an empty path, a connector's "+" — until something else is selected. */
  const [addTarget, setAddTarget] = React.useState<InsertTarget | null>(null);
  const openAddStep = React.useCallback((target: InsertTarget | null) => {
    setAddTarget(target);
    setTool("add");
  }, []);
  React.useEffect(() => setAddTarget(null), [selection]);
  React.useEffect(() => {
    if (tool !== "add") setAddTarget(null);
  }, [tool]);
  const openTriggerList = React.useCallback(() => setTool("trigger"), []);
  const openAi = React.useCallback(() => setTool("ai"), []);

  // ── editing the steps ────────────────────────────────────────────────────────────────────
  const titleOf = React.useCallback(
    (step: StepSpec) => words.stepTitle(step, definition) || words.stepKind(step),
    [words, definition],
  );

  const insert = React.useCallback(
    (type: AutomationStepType, target: InsertTarget) => {
      const made = newStep(newStepId(definition, baseline.definition), type);
      // A new split comes with Path 1 — named, so the name is there to change — and Anyone else.
      const step: StepSpec =
        made.type === "SPLIT"
          ? { ...made, paths: (made.paths ?? []).map((p, i) => ({ ...p, name: pathName(p.name, i) })) }
          : made;
      setDefinition(insertStep(definition, step, target));
      selectStep(step.id);
      setPaletteDrag(false);
    },
    [definition, baseline.definition, setDefinition, selectStep, pathName],
  );
  const addFromList = (type: AutomationStepType) => {
    // A step the pressed place belonged to may have been removed meanwhile.
    const pressed = addTarget && (!("stepId" in addTarget) || findStep(definition, addTarget.stepId)) ? addTarget : null;
    const beside: InsertTarget =
      selection?.kind === "step"
        ? { kind: "after", stepId: selection.id }
        : selection?.kind === "trigger"
          ? { kind: "trunkStart" }
          : { kind: "trunkEnd" };
    insert(type, pressed ?? beside);
    setAddTarget(null);
  };

  const announceMove = React.useCallback(
    (d: AutomationDefinition, stepId: string) => {
      const step = findStep(d, stepId);
      if (step)
        setAnnouncement(
          t("canvas.moved", { title: titleOf(step), number: numbers(d)[stepId] ?? "" }),
        );
    },
    [t, titleOf],
  );
  const move = React.useCallback(
    (stepId: string, target: InsertTarget) => {
      const next = moveStepAfter(definition, stepId, target);
      setDefinition(next);
      announceMove(next, stepId);
    },
    [definition, setDefinition, announceMove],
  );

  const remove = React.useCallback(
    (stepId: string) => {
      const before = definition;
      const step = findStep(before, stepId);
      setDefinition(removeStep(before, stepId));
      setSelection((s) => (s?.kind === "step" && s.id === stepId ? null : s));
      setMenuOpen(false);
      if (step) setAnnouncement(t("canvas.removed", { title: titleOf(step) }));
      // A change inside the editor, saved by itself and as easily put back: Undo, no confirm.
      showUndoToast({ message: t("settings.removed"), onUndo: () => setDefinition(before) });
    },
    [definition, setDefinition, t, titleOf],
  );
  const duplicate = (stepId: string) => {
    const copyId = newStepId(definition, baseline.definition);
    setDefinition(duplicateStep(definition, stepId, copyId));
    selectStep(copyId);
    setMenuOpen(false);
  };
  const toggleSkip = (stepId: string) => {
    setDefinition((d) => updateStep(d, stepId, (s) => ({ ...s, skipped: !s.skipped })));
    setMenuOpen(false);
  };

  const onCardCommand = React.useCallback(
    (stepId: string, command: CardCommand) => {
      switch (command) {
        case "open":
          selectStep(stepId);
          break;
        case "menu":
          selectStep(stepId);
          if (!readMode) window.setTimeout(() => setMenuOpen(true), 0);
          break;
        case "up":
        case "down": {
          const next = moveStep(definition, stepId, command === "up" ? -1 : 1);
          if (next !== definition && !sameDefinition(next, definition)) {
            setDefinition(next);
            announceMove(next, stepId);
          }
          break;
        }
        case "remove":
          remove(stepId);
          break;
        case "deselect":
          deselect();
          break;
      }
    },
    [selectStep, readMode, definition, setDefinition, announceMove, remove, deselect],
  );

  // ── saving ───────────────────────────────────────────────────────────────────────────────
  const createM = useAutomationMutation(createAutomationAction);
  const draftM = useAutomationMutation(saveAutomationDraftAction);
  const discardM = useAutomationMutation(discardAutomationChangesAction);
  const renameM = useAutomationMutation(renameAutomationAction);
  const saveM = useAutomationMutation(saveAutomationAction);
  const invalidateAutomations = useInvalidateAutomations();
  // Turned on or off and still held on the server: drawn as done, nothing saved meanwhile, then read as the server has it.
  const [statusHeld, setStatusHeld] = React.useState(false);
  const holdStatus = async ({
    kind,
    status: next,
    payload,
    message,
    onReleased,
    onRefused,
  }: {
    kind: "AUTOMATION_TURN_ON" | "AUTOMATION_TURN_OFF";
    status: "ACTIVE" | "PAUSED";
    payload?: Record<string, unknown>;
    message: string;
    onReleased?: (now: Automation) => void;
    onRefused?: (refused: ActionResult<unknown>) => void;
  }): Promise<boolean> => {
    const before = automationRef.current;
    if (!before) return false;
    const release = (now: Automation) => {
      setAutomation(now);
      setStatusHeld(false);
      onReleased?.(now);
    };
    const held = await holdWithUndo({
      kind,
      targetId: before.id,
      payload,
      message,
      invalidate: invalidateAutomations,
      quietRefusal: Boolean(onRefused),
      onRefused,
      onUndone: () => release(before),
      onSettled: () =>
        void internalApiClient
          .get<Automation>(`/automations/${before.id}`)
          .then(release)
          .catch(() => setStatusHeld(false)),
    });
    if (held) {
      setStatusHeld(true);
      setAutomation({ ...before, status: next, pause: null });
    }
    return held;
  };

  const [runsGoingOpen, setRunsGoingOpen] = React.useState(false);
  // Save changes over the volume threshold (`requireVolume`): asked once, then sent with every save of this session;
  // the backend refuses the save without it.
  const [volumeAsk, setVolumeAsk] = React.useState<number | null>(null);
  const volumeConfirmed = React.useRef(false);
  const [runsGoingError, setRunsGoingError] = React.useState<string | null>(null);
  const [turnOnCheck, setTurnOnCheck] = React.useState<AutomationCheck | null>(null);
  const [turnOnError, setTurnOnError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState<Partial<Record<HeaderButton, boolean>>>({});

  /** A save that did not go through: the editor stays as it is, and the toast offers it again. */
  const saveFailed = (error: unknown, retry: () => void) => {
    const message = messageForError(error);
    toast.error(t("toasts.saveFailed"), {
      description: isFallbackErrorMessage(message) ? undefined : message,
      action: { label: t("toasts.retry"), onClick: retry },
    });
  };

  // ── saving by itself ─────────────────────────────────────────────────────────────────────
  const [editedElsewhere, setEditedElsewhere] = React.useState(false);
  const canAutosave = canManage && !readModeOwn && version === null && !statusHeld && !editedElsewhere;
  const pendingSteps = autosaveSteps({
    status,
    saved: Boolean(automation),
    draft,
    persisted,
    live: baseline.definition,
  });
  const [autosaving, setAutosaving] = React.useState(false);
  const [autosaveFailed, setAutosaveFailed] = React.useState(false);
  const inFlight = React.useRef<Promise<boolean> | null>(null);
  /** The server's latest answer, readable at once: a save waiting for this one sends its version before any render. */
  const hold = (now: Automation) => {
    automationRef.current = now;
    setAutomation(now);
  };

  /**
   * Sends what is on screen and not yet on the server; true once the server holds it. One at a time: a save started
   * while another runs waits for it, then sends what is left. `create` saves a new one even untouched (Turn on).
   */
  const saveNow = async (create = false): Promise<boolean> => {
    while (inFlight.current) await inFlight.current;
    const work = (async (): Promise<boolean> => {
      const current = draftRef.current;
      const held = persistedRef.current;
      const stored = automationRef.current;
      const planned = autosaveSteps({
        status: stored?.status ?? "DRAFT",
        saved: Boolean(stored),
        draft: current,
        persisted: held,
        live: baselineRef.current.definition,
      });
      const steps = planned.length === 0 && create && !stored ? (["create"] as const) : planned;
      if (steps.length === 0) return true;
      const name = current.name.trim() || (current.definition.trigger ? words.triggerTitle(current.definition.trigger) : "") || tShared("unnamed");
      const meta = { name, description: current.description || null, icon: current.icon };
      setAutosaving(true);
      try {
        let saved: Automation | null = stored;
        for (const step of steps) {
          switch (step) {
            case "create":
              saved = await createM.mutateAsync({ ...meta, definition: current.definition });
              // The address names it from now on, without a navigation that would drop the editor's state.
              window.history.replaceState(null, "", `/automations/${saved.id}`);
              break;
            case "saveDraft":
            case "keepChanges":
              saved = await draftM.mutateAsync({ id: saved!.id, request: { ...meta, definition: current.definition, editVersion: saved!.editVersion } });
              break;
            case "discardChanges":
              saved = await discardM.mutateAsync(saved!.id);
              break;
            case "rename":
              saved = await renameM.mutateAsync({ id: saved!.id, request: { ...meta, editVersion: saved!.editVersion } });
              break;
          }
        }
        const kept: EditorDraft = { ...current, name };
        if (saved) hold(saved);
        setPersisted(kept);
        // The suggested name was saved as the name; it goes on following the trigger until somebody types another.
        if (!current.name.trim()) setDraft((d) => (d.name.trim() ? d : { ...d, name }));
        if ((saved?.status ?? "DRAFT") === "DRAFT") setBaseline(kept);
        setAutosaveFailed(false);
        return true;
      } catch (error) {
        // Somebody else saved it meanwhile: what is on screen stays, and nothing more is sent over theirs.
        if (isSavedElsewhere(error)) {
          setEditedElsewhere(true);
          setTurnOnError(t("banners.editedElsewhere"));
          return false;
        }
        setAutosaveFailed(true);
        saveFailed(error, () => void saveNowRef.current());
        return false;
      } finally {
        setAutosaving(false);
      }
    })();
    inFlight.current = work;
    try {
      return await work;
    } finally {
      if (inFlight.current === work) inFlight.current = null;
    }
  };
  const saveNowRef = React.useRef(saveNow);
  saveNowRef.current = saveNow;

  // A change is saved shortly after the typing stops; a failed save waits for the next change or Try again.
  React.useEffect(() => setAutosaveFailed(false), [draft]);
  const autosaveDue = canAutosave && pendingSteps.length > 0 && !autosaveFailed;
  React.useEffect(() => {
    if (!autosaveDue) return;
    const timer = window.setTimeout(() => void saveNowRef.current(), 800);
    return () => window.clearTimeout(timer);
  }, [autosaveDue, draft, persisted]);

  // Leaving by a link or closing the tab while something is still to be sent: it is sent first, then the link goes.
  const guard = useUnsavedChangesGuard(canAutosave && (pendingSteps.length > 0 || autosaving));

  /** What is wrong with no step: with who it runs for, or with the trigger. */
  const showStart = (found: AutomationCheck["problems"]) => {
    selectTrigger();
    if (found.find((p) => !p.stepId)?.field === "conditions") setTool("who");
  };

  const showProblems = (found: AutomationCheck["problems"], purpose: "turnOn" | "save") => {
    setProblemsFor(purpose);
    const first = problemsByStep(definition, found).keys().next().value;
    if (first === null) showStart(found);
    else if (first) selectStep(first);
  };

  /** What is on screen as it is published: a name nobody typed follows the trigger of the new version. */
  const named = (edited: EditorDraft): EditorDraft => ({
    ...edited,
    name: nameAfter(edited.name, baselineRef.current.definition.trigger, edited.definition.trigger),
  });

  /** Holds what was just published; a name, description or icon that changed with it is sent after it. */
  const published = async (automation: Automation, publishing: EditorDraft) => {
    let saved = automation;
    if (!sameMeta(publishing, persistedRef.current)) {
      saved = await renameM.mutateAsync({
        id: saved.id,
        request: { name: publishing.name, description: publishing.description || null, icon: publishing.icon, editVersion: saved.editVersion },
      });
    }
    hold(saved);
    setBaseline(publishing);
    setPersisted(publishing);
    // What was typed while it was being saved stays.
    setDraft((d) => (sameDefinition(d.definition, publishing.definition) ? { ...d, name: publishing.name } : d));
  };

  /** Publishes the definition of a live automation: its next version; the changes kept beside it are gone with it. */
  const saveDefinition = async (inFlightChoice: InFlightChoice) => {
    if (!automation) return;
    const publishing = named(draftRef.current);
    const result = await saveM.mutateAsync({
      id: automation.id,
      request: {
        definition: publishing.definition,
        inFlight: inFlightChoice,
        expectedVersionNo: automation.versionNo,
        confirmVolume: volumeConfirmed.current,
      },
    });
    await published(result.automation, publishing);
    toast.success(t("toasts.changesSaved"));
  };

  /** Save changes on a live automation: saved, a dialog took over (runs going, volume), held by missing details, or failed. */
  const persist = async (): Promise<SaveOutcome> => {
    if (!id || !automation) return "failed";
    setBusy({ saveChanges: true });
    try {
      // Whatever is still to be kept goes first, so nothing kept lands after the publish.
      if (!(await saveNow())) return "failed";
      if (!definitionChanged) {
        toast.success(t("toasts.changesSaved"));
        return "saved";
      }
      const checked = await runCheck(definition);
      if (checked.problems.length > 0) {
        showProblems(checked.problems, "save");
        return "held";
      }
      if (firingOverVolume(checked) && !volumeConfirmed.current) {
        setVolumeAsk(checked.messagesPerFiring);
        return "dialog";
      }
      if (Math.max(checked.runsGoing, automation.runsGoing) > 0) {
        setRunsGoingError(null);
        setRunsGoingOpen(true);
        return "dialog";
      }
      await saveDefinition("KEEP");
      return "saved";
    } catch (error) {
      saveFailed(error, () => void persist());
      return "failed";
    } finally {
      setBusy({});
    }
  };

  const onRunsGoingSave = async (choice: InFlightChoice) => {
    try {
      await saveDefinition(choice);
      setRunsGoingOpen(false);
    } catch {
      setRunsGoingError(t("runsGoingDialog.failed"));
    }
  };

  /** Discard: the kept changes are dropped and the live version is back on the canvas; Undo brings them back. */
  const discard = async () => {
    if (!automation) return;
    const before = draftRef.current.definition;
    const live = baselineRef.current.definition;
    setBusy({ discard: true });
    try {
      while (inFlight.current) await inFlight.current;
      const saved = await discardM.mutateAsync(automation.id);
      hold(saved);
      setDraft((d) => ({ ...d, definition: live }));
      setPersisted({ ...persistedRef.current, definition: live });
      setProblemsFor(null);
      showUndoToast({ message: t("toasts.changesDiscarded"), onUndo: () => setDefinition(before) });
    } catch (error) {
      showError(error);
    } finally {
      setBusy({});
    }
  };

  // ── turning on and off ───────────────────────────────────────────────────────────────────
  const startTurnOn = async () => {
    if (!definition.trigger) return;
    setBusy({ turnOn: true });
    try {
      // A new one is saved first: turning on is about a stored automation.
      if (!automationRef.current && !(await saveNow(true))) return;
      const checked = await runCheck(definition);
      const next = turnOnNext(checked);
      if (next.kind === "problems") {
        showProblems(next.problems, "turnOn");
        return;
      }
      setProblemsFor(null);
      setTurnOnError(null);
      setTurnOnCheck(checked);
    } catch (error) {
      showError(error);
    } finally {
      setBusy({});
    }
  };

  const confirmTurnOn = async (backfill: BackfillChoice, confirmVolume: boolean) => {
    if (!automation) return;
    setTurnOnError(null);
    setBusy({ turnOn: true });
    try {
      // Turning on validates what is stored: a draft's changes are sent first, a paused one's are published.
      if (status === "DRAFT") {
        if (!(await saveNow())) return;
      } else if (definitionChanged) {
        const publishing = named(draftRef.current);
        const result = await saveM.mutateAsync({
          id: automation.id,
          request: { definition: publishing.definition, inFlight: "KEEP", expectedVersionNo: automation.versionNo },
        });
        await published(result.automation, publishing);
      }
      const baselineBefore = baselineRef.current;
      // Held: a step that ran, an email that went, cannot be taken back by an Undo that comes after it.
      const held = await holdStatus({
        kind: "AUTOMATION_TURN_ON",
        status: "ACTIVE",
        payload: { backfill, confirmVolume },
        message: t("toasts.turnedOn"),
        onReleased: (now) => now.status !== "ACTIVE" && setBaseline(baselineBefore),
        onRefused: (refused) => setTurnOnError(refused.errorMessage ?? t("turnOnDialog.failed")),
      });
      if (!held) return;
      setBaseline(draftRef.current);
      setPersisted(draftRef.current);
      // Turned on from the editor, it stays in fields: the live banner says what saving now means.
      setEditing(true);
      setTurnOnCheck(null);
    } catch {
      setTurnOnError(t("turnOnDialog.failed"));
    } finally {
      setBusy({});
    }
  };

  const turnOff = async () => {
    if (!id) return;
    setBusy({ turnOff: true });
    try {
      await holdStatus({ kind: "AUTOMATION_TURN_OFF", status: "PAUSED", message: t("toasts.turnedOff") });
    } finally {
      setBusy({});
    }
  };

  const openTestRun = () => {
    setTurnOnCheck(null);
    setTestExpanded(false);
    setSelection(null);
    setRunId(null);
    setRun(null);
    setTestOpen(true);
    setTool((current) => (current === "test" ? null : current));
  };
  const closeTestRun = () => {
    setTestExpanded(false);
    setTestOpen(false);
  };

  const onHeaderButton = (button: HeaderButton) => {
    // Nothing to test or turn on until something starts it: the button says so and opens the list.
    if ((button === "testRun" || button === "turnOn") && !definition.trigger) {
      explain(t("needs.trigger"));
      openTriggerList();
      return;
    }
    switch (button) {
      case "testRun":
        if (testOpen) closeTestRun();
        else openTestRun();
        break;
      case "saveChanges":
        void persist();
        break;
      case "discard":
        void discard();
        break;
      case "turnOn":
        void startTurnOn();
        break;
      case "turnOff":
        void turnOff();
        break;
      case "edit":
        setEditing(true);
        break;
    }
  };

  const startTurnOnRef = React.useRef(startTurnOn);
  startTurnOnRef.current = startTurnOn;

  // ?turnOn=1: the list's "Turn on" opens the editor straight into the turn-on flow.
  const turnedOnOnLoad = React.useRef(false);
  React.useEffect(() => {
    if (!initial.turnOnOnLoad || turnedOnOnLoad.current) return;
    turnedOnOnLoad.current = true;
    void startTurnOnRef.current();
  }, [initial.turnOnOnLoad]);

  // ── leaving: at once, with whatever is still to be sent sent first ───────────────────────
  const close = async () => {
    if (await saveNow()) router.push("/automations");
  };
  React.useEffect(() => {
    if (!guard.pendingHref) return;
    void saveNowRef.current().then((ok) => (ok ? guard.leave() : guard.stay()));
    // Only a new held link starts this; the guard's functions change with every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guard.pendingHref]);

  // ── noddo AI (answered, never drafted) ──────────────────────────────────────────────
  const [aiValue, setAiValue] = React.useState(initial.aiPrompt ?? "");
  const [aiTurns, setAiTurns] = React.useState<AiTurn[]>([]);
  const [aiBusy, setAiBusy] = React.useState(false);
  const aiUndo = React.useRef(new Map<number, AutomationDefinition>());
  const aiConversation = React.useRef({ id: initial.fromChat ?? null });
  const chat = useChatEcho(initial.fromChat);
  const askAi = React.useCallback(
    async (prompt: string) => {
      const turnId = Date.now();
      setAiTurns((turns) => [...turns, { id: turnId, prompt, reply: null }]);
      setAiValue("");
      setAiBusy(true);
      try {
        const before = draftRef.current.definition;
        const reply = await noddoAiDraft(prompt, before, aiConversation.current);
        // A reply that changes no step leaves the draft as it was: nothing to save, nothing to undo.
        if ((reply.kind === "draft" || reply.kind === "cantDo") && reply.changedSteps > 0) {
          aiUndo.current.set(turnId, before);
          setDefinition(reply.definition);
        }
        setAiTurns((turns) =>
          turns.map((turn) => (turn.id === turnId ? { ...turn, reply } : turn)),
        );
        if (reply.kind === "draft" || reply.kind === "cantDo") chat.echo(prompt, reply.message);
      } catch {
        setAiTurns((turns) =>
          turns.map((turn) => (turn.id === turnId ? { ...turn, reply: { kind: "error" } } : turn)),
        );
      } finally {
        setAiBusy(false);
      }
    },
    [setDefinition, chat],
  );
  const undoAi = (turnId: number) => {
    const before = aiUndo.current.get(turnId);
    if (before) setDefinition(before);
    setAiTurns((turns) =>
      turns.map((turn) => (turn.id === turnId ? { ...turn, undone: true } : turn)),
    );
  };
  const askedOnLoad = React.useRef(false);
  React.useEffect(() => {
    if (!initial.aiPrompt || askedOnLoad.current) return;
    askedOnLoad.current = true;
    void askAi(initial.aiPrompt);
  }, [initial.aiPrompt, askAi]);

  // ── read mode hides what cannot be used there ────────────────────────────────────────────
  React.useEffect(() => {
    if (readMode && (tool === "ai" || tool === "add" || tool === "trigger")) setTool(null);
    if (readMode) setMenuOpen(false);
  }, [readMode, tool]);

  // ── where the windows are, so the canvas fits into what is left ──────────────────────────
  const selectedStep = selection?.kind === "step" ? findStep(shown, selection.id) : null;
  const rightOpen =
    (testOpen && !testExpanded) ||
    runId !== null ||
    selectedStep !== null ||
    (selection?.kind === "trigger" && shown.trigger !== null);
  // Where the settings window stands, so the line from the selected card ends on its edge and the canvas can bring
  // the card within its height.
  const settingsRef = React.useRef<HTMLDivElement>(null);
  const rightFadeRef = useScrollFade<HTMLDivElement>();
  const [settingsHeight, setSettingsHeight] = React.useState(0);
  const settingsShown =
    !testOpen &&
    runId === null &&
    (selectedStep !== null || (selection?.kind === "trigger" && shown.trigger !== null));
  React.useEffect(() => {
    const el = settingsRef.current;
    if (!el || !settingsShown) {
      setSettingsHeight(0);
      return;
    }
    const observer = new ResizeObserver(() => setSettingsHeight(el.offsetHeight));
    observer.observe(el);
    setSettingsHeight(el.offsetHeight);
    return () => observer.disconnect();
  }, [settingsShown, selection]);
  const windowSpan: WindowSpan | null =
    settingsShown && settingsHeight > 0
      ? { right: RIGHT_W + EDGE, top: EDGE, bottom: EDGE + settingsHeight }
      : null;
  const topRef = React.useRef<HTMLDivElement>(null);
  const [topHeight, setTopHeight] = React.useState(0);
  React.useEffect(() => {
    const el = topRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setTopHeight(el.offsetHeight));
    observer.observe(el);
    setTopHeight(el.offsetHeight);
    return () => observer.disconnect();
  }, []);
  const leftInset =
    EDGE + BLOCK_W + (tool && !(tool === "test" && testExpanded) ? TOOL_W[tool] : 0) + EDGE;
  const topOffset = SENTENCE_TOP + (testOpen ? TEST_BAR_ROOM : 0);
  const insets: CanvasInsets = {
    left: leftInset,
    right: rightOpen ? RIGHT_W + 2 * EDGE : 0,
    top: topOffset + topHeight + EDGE,
    bottom: ZOOM_ROOM,
  };
  // The top block grows with a banner (the live one): the canvas moves down with it, or the When card slides under
  // the sentence.
  const fitKey = `${tool ?? ""}|${testOpen}|${testExpanded}|${rightOpen}|${version?.versionNo ?? ""}|${topHeight}`;

  // ── the header ───────────────────────────────────────────────────────────────────────────
  const buttons = headerButtons({ status, readMode: readModeOwn, canManage, changed: definitionChanged });

  // ── the banner ──────────────────────────────────────────────────────────────────────────
  const problemOrder = React.useMemo(() => [...byStep.keys()], [byStep]);
  const showNext = () => {
    const current =
      selection?.kind === "trigger" ? null : selection?.kind === "step" ? selection.id : undefined;
    const next = nextProblem(problemOrder, current);
    if (next === null) showStart(problems);
    else if (next) selectStep(next);
  };

  // ── the left window ──────────────────────────────────────────────────────────────────────
  const leftWindow = (): React.ReactNode => {
    switch (tool) {
      case "ai":
        return (
          <ToolWindowFrame
            title={t("tools.ai.title")}
            width={400}
            onClose={() => setTool(null)}
            footer={
              <AiComposer
                value={aiValue}
                busy={aiBusy}
                onChange={setAiValue}
                onSubmit={(p) => void askAi(p)}
              />
            }
          >
            <AiWindow turns={aiTurns} fromChat={Boolean(initial.fromChat)} earlier={chat.earlier} onSubmit={(p) => void askAi(p)} onUndo={undoAi} />
          </ToolWindowFrame>
        );
      case "add":
        return (
          <ToolWindowFrame
            title={t("tools.add.title")}
            width={320}
            onClose={() => setTool(null)}
            footer={<AddStepHint />}
            bodyClassName="p-0"
          >
            <AddStepWindow
              actions={catalog.actions}
              onAdd={addFromList}
              onDragChange={setPaletteDrag}
            />
          </ToolWindowFrame>
        );
      case "trigger":
        return (
          <ToolWindowFrame
            title={t("tools.trigger.title")}
            width={320}
            onClose={() => setTool(null)}
          >
            <TriggerList
              catalog={catalog}
              current={definition.trigger}
              onPick={(trigger) => {
                setDefinition((d) => ({ ...d, trigger }));
                setSelection({ kind: "trigger" });
                setTool(null);
              }}
            />
          </ToolWindowFrame>
        );
      case "who":
        return (
          <ToolWindowFrame
            title={t("tools.who.title")}
            width={320}
            onClose={() => setTool(null)}
            bodyClassName="p-5"
          >
            <WhoItRunsFor
              conditions={shown.conditions}
              readOnly={readMode}
              check={check}
              problems={problems.filter((p) => !p.stepId)}
              onChange={(conditions) => setDefinition((d) => ({ ...d, conditions }))}
            />
          </ToolWindowFrame>
        );
      case "runs":
        return id ? (
          <RunHistoryWindow
            automationId={id}
            selectedRunId={runId}
            onOpenRun={(next) => {
              setSelection(null);
              setRun(null);
              setRunId(next);
            }}
            onClose={() => setTool(null)}
          />
        ) : null;
      case "versions":
        return (
          <VersionsWindow
            automationId={id}
            onView={(next) => {
              setVersion(next);
              setSelection(null);
            }}
            onClose={() => setTool(null)}
          />
        );
      default:
        return null;
    }
  };

  // ── the right window ─────────────────────────────────────────────────────────────────────
  const stepNumbers = React.useMemo(() => numbers(shown), [shown]);
  /** Who sees what: a process trigger's own fields filled with a sample. */
  const exampleSamples = React.useMemo((): Record<string, string> => {
    const trigger = shown.trigger;
    if (trigger?.type !== "EVENT" || trigger.event !== "PROCESS_COMPLETED") return {};
    const kind = trigger.process === "ANY_OFFBOARDING" ? "offboarding" : "onboarding";
    const template =
      catalog.processTemplates.find((p) => p.value === trigger.process)?.label ?? null;
    const type = t("whoSeesWhat.sample.processType", { kind });
    return { processName: template ?? type, processType: type };
  }, [shown.trigger, catalog.processTemplates, t]);
  // One instance, windowed or expanded into its dialog (a portal): one instance per place would lose the pick and the
  // result on expanding.
  const testWindow = testOpen ? (
    <TestRunWindow
      automationId={id}
      name={displayName}
      definition={definition}
      expanded={testExpanded}
      onExpand={setTestExpanded}
      onClose={closeTestRun}
    />
  ) : null;
  const rightWindow = (): React.ReactNode => {
    // Expanded, the same instance stays here and draws its dialog in a portal — moving it would remount it.
    if (testOpen) return testWindow;
    if (runId) {
      return (
        <RunWindow
          runId={runId}
          definition={shown}
          canManage={canManage}
          onRun={setRun}
          onClose={() => {
            setRunId(null);
            setRun(null);
          }}
        />
      );
    }
    if (selectedStep) {
      const type = tShared(`stepType.${selectedStep.type}`);
      const example = check?.examples.find((e) => e.stepId === selectedStep.id) ?? null;
      return (
        <>
          <div ref={settingsRef} className="flex max-h-full min-h-0 shrink-0 flex-col">
            <StepSettingsWindow
              eyebrow={t("settings.step", { number: stepNumbers[selectedStep.id] ?? "" })}
              title={type}
              icon={STEP_TYPE_ICONS[selectedStep.type]}
              menu={
                readMode
                  ? null
                  : {
                      skipped: Boolean(selectedStep.skipped),
                      open: menuOpen,
                      onOpenChange: setMenuOpen,
                      onDuplicate: () => duplicate(selectedStep.id),
                      onToggleSkip: () => toggleSkip(selectedStep.id),
                      onRemove: () => remove(selectedStep.id),
                    }
              }
              onClose={deselect}
            >
              <FormPlaceContext.Provider value={id ? `AUTOMATION:${id}` : null}>
                <StepFields
                  definition={shown}
                  step={selectedStep}
                  catalog={catalog}
                  readOnly={readMode}
                  problems={problems.filter((p) => p.stepId === selectedStep.id)}
                  onChange={(step) => setDefinition((d) => updateStep(d, step.id, () => step))}
                />
              </FormPlaceContext.Provider>
            </StepSettingsWindow>
          </div>
          <WhoSeesWhat
            step={selectedStep}
            example={example}
            loading={checking}
            companyName={company?.name ?? ""}
            timeOff={countsRequests(shown)}
            samples={exampleSamples}
          />
        </>
      );
    }
    if (selection?.kind === "trigger" && shown.trigger) {
      return (
        <div ref={settingsRef} className="flex max-h-full min-h-0 shrink-0 flex-col">
          <StepSettingsWindow
            eyebrow={t("settings.trigger")}
            title={triggerName(shown.trigger)}
            triggerMenu={readMode ? null : { onChange: () => setTool("trigger") }}
            onClose={deselect}
          >
            <TriggerFields
              definition={shown}
              catalog={catalog}
              readOnly={readMode}
              problems={problems.filter((p) => !p.stepId)}
              onChange={setDefinition}
              onOpenWho={() => setTool("who")}
            />
          </StepSettingsWindow>
        </div>
      );
    }
    return null;
  };

  const left = leftWindow();
  const right = rightWindow();
  // Whether what is on screen is saved — in edit mode only; a new one says nothing until it has been saved once. A
  // change about to be sent already reads "Saving…".
  const saving = autosaving || autosaveDue || Boolean(busy.saveChanges) || saveM.isPending || discardM.isPending;
  const saveState: SaveState | null = !canAutosave
    ? null
    : autosaveFailed
      ? "unsaved"
      : saving
        ? "saving"
        : id
          ? "saved"
          : null;
  const live = !readMode && version === null && (status === "ACTIVE" || status === "PAUSED");
  const problemCount = byStep.size;

  return (
    <div className="flex h-full min-h-0 flex-col bg-canvas" data-test="automation-editor">
      <EditorHeader
        name={displayName}
        icon={draft.icon}
        trigger={definition.trigger}
        status={status}
        stopped={stopped}
        buttons={buttons}
        busy={busy}
        canRename={!readMode}
        saveState={saveState}
        notLive={live && definitionChanged}
        testRunOpen={testOpen}
        readyToTry={!readMode && status === "DRAFT" && definition.steps.length > 0 && check?.problems.length === 0}
        onRename={(name) => setDraft((d) => ({ ...d, name }))}
        onIcon={(icon) => setDraft((d) => ({ ...d, icon }))}
        onClose={() => void close()}
        onButton={onHeaderButton}
      />

      <div className="relative min-h-0 flex-1 overflow-hidden">
        <AutomationCanvas
          definition={shown}
          actions={catalog.actions}
          readOnly={readMode}
          selectedStepId={selection?.kind === "step" ? selection.id : null}
          triggerSelected={selection?.kind === "trigger"}
          needs={needs}
          pathErrors={pathErrors}
          edited={edited}
          runStates={runStates}
          offerAi={!id && !readMode}
          insets={insets}
          windowSpan={windowSpan}
          fitKey={fitKey}
          paletteDrag={paletteDrag}
          announcement={announcement}
          onSelectStep={selectStep}
          onSelectTrigger={selectTrigger}
          onDeselect={deselect}
          onChooseTrigger={openTriggerList}
          onOpenAi={openAi}
          onOpenAddStep={openAddStep}
          onInsert={insert}
          onMove={move}
          onCardCommand={onCardCommand}
        />

        {/* The tool block and its window, top left. */}
        <div className="pointer-events-none absolute top-4 bottom-4 left-4 z-10 flex items-start">
          <div className="pointer-events-auto">
            <ToolBlock
              open={tool}
              readOnly={readMode}
              onToggle={toggleTool}
            />
          </div>
          {left && <div className="pointer-events-auto flex h-full min-h-0 flex-col">{left}</div>}
          {testOpen && (
            <div className="pointer-events-auto ml-4">
              <TestRunBar onClose={closeTestRun} />
            </div>
          )}
        </div>

        {/* Banners and the sentence, top centre, in the part the windows leave free. */}
        <div
          className="pointer-events-none absolute z-10 flex justify-center px-4"
          style={{ top: topOffset, left: insets.left - EDGE, right: insets.right }}
        >
          <div
            ref={topRef}
            className="pointer-events-auto flex w-full max-w-[720px] flex-col gap-3"
          >
            {version && (
              <CanvasBanner
                icon={Layers01Icon}
                action={
                  <Button type="button" variant="link" onClick={() => setVersion(null)}>
                    {t("banners.backToCurrent")}
                  </Button>
                }
              >
                {t("banners.version", {
                  number: version.versionNo,
                  date: shortDates.date(version.createdAt),
                })}
              </CanvasBanner>
            )}
            {editedElsewhere && (
              <CanvasBanner
                tone="warning"
                action={
                  <Button type="button" variant="link" onClick={() => window.location.reload()}>
                    {t("banners.reload")}
                  </Button>
                }
              >
                {t("banners.editedElsewhere")}
              </CanvasBanner>
            )}
            {problemCount > 0 && (
              <CanvasBanner
                tone="warning"
                action={
                  <Button type="button" variant="link" onClick={showNext}>
                    {t("banners.showNext")}
                  </Button>
                }
              >
                {problemsFor === "save"
                  ? t("banners.needsDetailsToSave", { count: problemCount })
                  : t("banners.needsDetails", { count: problemCount })}
              </CanvasBanner>
            )}
            {live && problemCount === 0 && (
              <CanvasBanner>{t(status !== "PAUSED" ? "banners.live" : stopped ? "banners.stopped" : "banners.paused")}</CanvasBanner>
            )}
            <SentenceCard
              parts={words.sentence(shown)}
              selectedStepId={selection?.kind === "step" ? selection.id : null}
            />
          </div>
        </div>

        {/* The step settings and Who sees what, or a run's window, on the right: together they end 16 above the zoom
            control, and what does not fit scrolls inside, its cut edge fading. */}
        {right && (
          <div
            ref={rightFadeRef}
            className="scroll-fade absolute top-4 right-4 z-10 flex w-[340px] flex-col gap-3 overflow-y-auto"
            style={{ bottom: ZOOM_ROOM }}
            data-test="right-windows"
          >
            {right}
          </div>
        )}
      </div>

      <ConfirmActionModal
        isOpen={volumeAsk !== null}
        title={t("volumeDialog.title", { name: displayName })}
        description={t.rich("volumeDialog.description", {
          count: volumeAsk ?? 0,
          b: (chunks) => <strong className="font-semibold">{chunks}</strong>,
        })}
        confirmLabel={t("volumeDialog.confirm")}
        onCancelAction={() => setVolumeAsk(null)}
        onConfirmAction={() => {
          volumeConfirmed.current = true;
          setVolumeAsk(null);
          void persist();
        }}
      />

      <RunsGoingDialog
        open={runsGoingOpen}
        name={displayName}
        runsGoing={Math.max(check?.runsGoing ?? 0, automation?.runsGoing ?? 0)}
        saving={saveM.isPending || renameM.isPending}
        error={runsGoingError}
        onCancel={() => setRunsGoingOpen(false)}
        onSave={(choice) => void onRunsGoingSave(choice)}
      />

      {turnOnCheck && (
        <TurnOnDialog
          open
          name={displayName}
          check={{ ...turnOnCheck, audiences: audienceWords(turnOnCheck.audiences) }}
          everyone={!hasConditions(definition.conditions)}
          waitingKind={waitingKindOf(definition)}
          notConnected={notConnectedSteps(definition).map(titleOf)}
          turning={Boolean(busy.turnOn)}
          error={turnOnError}
          onCancel={() => setTurnOnCheck(null)}
          onTestFirst={openTestRun}
          onConfirm={(backfill, confirmVolume) => void confirmTurnOn(backfill, confirmVolume)}
        />
      )}
    </div>
  );
};
