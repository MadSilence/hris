import { errorCodes } from "@/lib/errors/codes";
import type {
  AutomationCheck,
  AutomationDefinition,
  AutomationProblem,
  AutomationRun,
  AutomationStatus,
  BackfillChoice,
  StepSpec,
} from "@/models/automations";
import { flatten } from "@/components/modules/automations/model/tree";

/**
 * The editor's decisions, pure: which header buttons, what a turn-on attempt leads to, which cards are edited, which
 * need details, what a run's state is on each card. No React, no words — the components read these.
 */

// ── what is being edited ──────────────────────────────────────────────────────────────────────

export type EditorDraft = {
  name: string;
  description: string;
  icon: string | null;
  definition: AutomationDefinition;
};

export const sameDefinition = (a: AutomationDefinition, b: AutomationDefinition): boolean => JSON.stringify(a) === JSON.stringify(b);

export const sameMeta = (a: EditorDraft, b: EditorDraft): boolean =>
  a.name === b.name && a.description === b.description && a.icon === b.icon;

/** A step without the steps under it: a branch point is "edited" for its own fields, not for what its paths hold. */
const own = (step: StepSpec): string => {
  const rest: StepSpec = { ...step };
  delete rest.approved;
  delete rest.declined;
  delete rest.paths;
  delete rest.otherwise;
  return JSON.stringify([rest, step.paths?.map((p) => ({ ...p, steps: undefined })), step.otherwise ? { ...step.otherwise, steps: undefined } : null]);
};

/** The steps of `current` that are new or changed against `saved` — "· edited" on a live automation's cards. */
export const editedStepIds = (saved: AutomationDefinition | null, current: AutomationDefinition): Set<string> => {
  const before = new Map(flatten(saved).map((n) => [n.step.id, own(n.step)]));
  const out = new Set<string>();
  for (const node of flatten(current)) {
    if (before.get(node.step.id) !== own(node.step)) out.add(node.step.id);
  }
  return out;
};

// ── the header ────────────────────────────────────────────────────────────────────────────────

export type HeaderButton = "testRun" | "discard" | "turnOn" | "turnOff" | "saveChanges" | "edit";

/**
 * The header's buttons on the right: Test run, then by status. A draft saves by itself, so it has no save button; a
 * live one offers Save changes only while changes are kept beside it, and then Discard instead of Turn off. Read mode
 * shows Edit alone after Test run; a viewer sees none, and Edit is not offered on an archived automation.
 */
export const headerButtons = ({
  status,
  readMode,
  canManage,
  changed = false,
}: {
  status: AutomationStatus;
  readMode: boolean;
  canManage: boolean;
  /** A live one's definition differs from its current version. */
  changed?: boolean;
}): HeaderButton[] => {
  if (!canManage) return [];
  if (readMode) return status === "ARCHIVED" ? [] : ["testRun", "edit"];
  switch (status) {
    case "DRAFT":
      return ["testRun", "turnOn"];
    case "ACTIVE":
      return changed ? ["testRun", "discard", "saveChanges"] : ["testRun", "turnOff"];
    case "PAUSED":
      return changed ? ["testRun", "discard", "turnOn", "saveChanges"] : ["testRun", "turnOn"];
    case "ARCHIVED":
      return [];
  }
};

// ── saving by itself ──────────────────────────────────────────────────────────────────────────

export type AutosaveStep = "create" | "saveDraft" | "keepChanges" | "discardChanges" | "rename";

/**
 * What saving by itself sends for what is on screen against what the server holds (`persisted`). A new one is created
 * once it was changed and has a name or something that starts it (the name is suggested from that); a draft is saved
 * whole; on a live one the definition is kept beside the current version (`live`) — or, put back to it, the kept
 * changes are dropped — and the name, which is not versioned, is renamed at once.
 */
export const autosaveSteps = ({
  status,
  saved,
  draft,
  persisted,
  live,
}: {
  status: AutomationStatus;
  /** It exists on the server. */
  saved: boolean;
  draft: EditorDraft;
  persisted: EditorDraft;
  /** The current version, on a live one. */
  live: AutomationDefinition;
}): AutosaveStep[] => {
  const definitionChanged = !sameDefinition(draft.definition, persisted.definition);
  const metaChanged = !sameMeta(draft, persisted);
  if (!definitionChanged && !metaChanged) return [];
  if (!saved) return draft.name.trim() || draft.definition.trigger ? ["create"] : [];
  if (status === "DRAFT") return ["saveDraft"];
  if (status !== "ACTIVE" && status !== "PAUSED") return [];
  if (!definitionChanged) return ["rename"];
  if (sameDefinition(draft.definition, live)) return metaChanged ? ["discardChanges", "rename"] : ["discardChanges"];
  return ["keepChanges"];
};

/** Active, Paused and Archived open read only; so does anything for a viewer. */
export const opensReadOnly = (status: AutomationStatus): boolean => status !== "DRAFT";

// ── turning on ────────────────────────────────────────────────────────────────────────────────

export type TurnOnNext = { kind: "problems"; problems: AutomationProblem[] } | { kind: "confirm"; waiting: boolean };

/** What a Turn on leads to once the check is back: missing details, or the dialog, with waiting cases or not. */
export const turnOnNext = (check: Pick<AutomationCheck, "problems" | "waitingCases">): TurnOnNext =>
  check.problems.length > 0
    ? { kind: "problems", problems: check.problems }
    : { kind: "confirm", waiting: check.waitingCases > 0 };

/** The messages turning on would send at once: only when the waiting cases are taken in. */
export const messagesNow = (check: Pick<AutomationCheck, "messagesPerFiring" | "waitingCases">, backfill: BackfillChoice): number =>
  backfill === "ALL" ? check.messagesPerFiring * check.waitingCases : 0;

/**
 * Over the threshold, "I understand, send them" has to be ticked before Turn on — for the messages one firing sends (a
 * schedule's whole firing) or the waiting cases taken in at once, whichever is more. The backend asks the same of one
 * firing (`requireVolume`); asking only for the waiting cases, a schedule to everybody could not be turned on at all.
 */
export const needsVolumeTick = (
  check: Pick<AutomationCheck, "messagesPerFiring" | "waitingCases" | "volumeThreshold">,
  backfill: BackfillChoice,
): boolean => Math.max(messagesNow(check, backfill), check.messagesPerFiring) > check.volumeThreshold;

/** Whether one firing alone is over the threshold — what Save changes asks about on a live automation. */
export const firingOverVolume = (check: Pick<AutomationCheck, "messagesPerFiring" | "volumeThreshold">): boolean =>
  check.messagesPerFiring > check.volumeThreshold;

// ── missing details ───────────────────────────────────────────────────────────────────────────

export type NeedsKey =
  | "trigger"
  | "notSignable"
  | "formNotReady"
  | "assignee"
  | "approver"
  | "recipients"
  | "subject"
  | "body"
  | "text"
  | "title"
  | "assignable"
  | "policy"
  | "form"
  | "question"
  | "paths"
  | "task"
  | "field"
  | "documents"
  | "survey"
  | "placeholder"
  | "other";


/** The "Add …" / "Choose …" line a card shows for a problem, by the field the check names. */
export const needsKey = (problem: AutomationProblem, step: StepSpec | null): NeedsKey => {
  if (!problem.stepId) return "trigger";
  // The text is there; a field in it is not one the flow knows, so "Add a title" would send the author looking for a hole.
  if (problem.code === errorCodes.automation.UNKNOWN_PLACEHOLDER) return "placeholder";
  if (problem.code === errorCodes.automation.TEMPLATE_NOT_SIGNABLE) return "notSignable";
  if (problem.code === errorCodes.automation.FORM_NOT_READY) return "formNotReady";
  switch (problem.field) {
    case "assignee":
      return step?.type === "REQUEST_APPROVAL" ? "approver" : "assignee";
    case "recipients":
    case "tell":
      return "recipients";
    case "subject":
      return "subject";
    case "body":
      return "body";
    case "text":
      return "text";
    case "title":
      return "title";
    case "assignableType":
    case "assignableId":
    case "relation":
      return "assignable";
    case "policyId":
      return "policy";
    case "formId":
      return "form";
    case "question":
      return "question";
    case "paths":
      return "paths";
    case "taskStepId":
      return "task";
    case "field":
      return "field";
    case "documents":
      return "documents";
    case "survey":
      return "survey";
    default:
      return "other";
  }
};

/** The problems by step, the trigger's under `null`, in the order the steps are drawn — what Show next walks. */
export const problemsByStep = (definition: AutomationDefinition, problems: AutomationProblem[]): Map<string | null, AutomationProblem[]> => {
  const out = new Map<string | null, AutomationProblem[]>();
  const order = [null, ...flatten(definition).map((n) => n.step.id)];
  for (const id of order) {
    const own = problems.filter((p) => (p.stepId ?? null) === id);
    if (own.length > 0) out.set(id, own);
  }
  // A problem about a step that is no longer there still counts, at the end.
  for (const p of problems) {
    if (!out.has(p.stepId ?? null)) out.set(p.stepId ?? null, problems.filter((q) => q.stepId === p.stepId));
  }
  return out;
};

/** The next place with a problem after `current` — round the end back to the first. */
export const nextProblem = (order: (string | null)[], current: string | null | undefined): string | null | undefined => {
  if (order.length === 0) return undefined;
  const at = current === undefined ? -1 : order.indexOf(current);
  return order[(at + 1) % order.length];
};

// ── a run on the canvas ───────────────────────────────────────────────────────────────────────

export type RunCardState = "done" | "waiting" | "failed" | "skipped" | "notStarted";

/** Each step's state in an open run: what it reached, and "Not started yet" for what lies ahead. */
export const runCardStates = (run: AutomationRun | null, definition: AutomationDefinition | null): Record<string, RunCardState> | null => {
  if (!run) return null;
  const out: Record<string, RunCardState> = {};
  for (const node of flatten(definition)) out[node.step.id] = "notStarted";
  for (const s of run.steps ?? []) {
    switch (s.status) {
      case "DONE":
        out[s.stepId] = "done";
        break;
      case "WAITING":
        out[s.stepId] = "waiting";
        break;
      case "FAILED":
        out[s.stepId] = "failed";
        break;
      case "SKIPPED":
      case "CANCELLED":
      case "STOPPED":
        out[s.stepId] = "skipped";
        break;
      default:
        out[s.stepId] = "notStarted";
    }
  }
  return out;
};

// ── the keyboard on a card ────────────────────────────────────────────────────────────────────

export type CardCommand = "open" | "menu" | "up" | "down" | "remove" | "deselect";

type KeyLike = Pick<KeyboardEvent, "key" | "altKey" | "shiftKey" | "metaKey" | "ctrlKey">;

/** A card's keys: every move a mouse makes on the canvas, without one. */
export const cardKeyCommand = (event: KeyLike): CardCommand | null => {
  if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) return "menu";
  if (event.altKey && event.key === "ArrowUp") return "up";
  if (event.altKey && event.key === "ArrowDown") return "down";
  if (event.metaKey || event.ctrlKey || event.altKey) return null;
  switch (event.key) {
    case "Enter":
    case " ":
      return "open";
    case "Delete":
    case "Backspace":
      return "remove";
    case "Escape":
      return "deselect";
    default:
      return null;
  }
};

/** Keys typed into a field are the field's, not the canvas's. */
export const isTypingTarget = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
};

// ── the trigger ───────────────────────────────────────────────────────────────────────────────

/** Time-off events wait as requests; the turn-on dialog says "requests" for them and "cases" for the rest. */
export const countsRequests = (definition: AutomationDefinition): boolean =>
  definition.trigger?.type === "EVENT" && (definition.trigger.event ?? "").startsWith("TIME_OFF_");

/** Steps a run skips because they are not connected yet. */
export const notConnectedSteps = (definition: AutomationDefinition): StepSpec[] =>
  flatten(definition).map((n) => n.step).filter((s) => s.type === "SEND_SURVEY");
