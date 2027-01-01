/**
 * The seams between the parts of the automations screens: each folder (model, shared, list, activity, editor,
 * settings, runs) uses another only through what is declared here. Each part has its own message catalogue; shared
 * words are in `automations`.
 */
import type { AttachedFile } from "@/components/modules/assistant";
import type {
  Automation,
  AutomationCatalog,
  AutomationCheck,
  AutomationDefinition,
  AutomationProblem,
  AutomationRun,
  AutomationStatus,
  AutomationVersion,
  StepSpec,
  TriggerSpec,
} from "@/models/automations";
import type { Segment } from "@/models/segment/Segment";

// ── settings/ → editor/ ────────────────────────────────────────────────────────────────────────

/** The trigger list ("What starts it" tool window). Picking one sets the trigger with its defaults. */
export type TriggerListProps = {
  catalog: AutomationCatalog;
  current: TriggerSpec | null;
  onPick: (trigger: TriggerSpec) => void;
};

/**
 * One trigger's settings, inside the step settings window under "What starts it". It edits the whole definition
 * because "Someone joins a group" reads Who it runs for, and changing the trigger can make steps need details.
 */
export type TriggerFieldsProps = {
  definition: AutomationDefinition;
  catalog: AutomationCatalog;
  readOnly: boolean;
  problems: AutomationProblem[];
  onChange: (definition: AutomationDefinition) => void;
  /** "Someone joins a group" names Who it runs for and opens its window from a button. */
  onOpenWho?: () => void;
};

/**
 * One step's settings: its own fields, a divider, then the common When and Only if. A split's
 * paths and an approval's no-answer settings are fields of the step. Read mode shows icon rows instead.
 */
export type StepFieldsProps = {
  definition: AutomationDefinition;
  step: StepSpec;
  catalog: AutomationCatalog;
  readOnly: boolean;
  /** The problems of this step only (the field shows `FieldError`). */
  problems: AutomationProblem[];
  onChange: (step: StepSpec) => void;
};

/** "Who it runs for": Everyone / Only some people and the condition builder, with the count. */
export type WhoItRunsForProps = {
  conditions: Segment;
  readOnly: boolean;
  /** The last check's count and people, for "48 people match · See who"; null while it loads. */
  check: AutomationCheck | null;
  problems?: AutomationProblem[];
  onChange: (conditions: Segment) => void;
};

/** The one condition builder (Who it runs for, a trigger's "Only when", a step's "Only if", a path, Activity's Filters). */
export type ConditionBuilderProps = {
  value: Segment | null;
  readOnly?: boolean;
  onChange: (value: Segment | null) => void;
  /** "48 people match · See who" under the group, when the caller has a count. */
  count?: { matching: number; people: { id: string | null; name: string | null }[] } | null;
};

/** The words of an automation for cards, the sentence and lists — exported by `settings/` as `useAutomationWords()`. */
export type SentencePart = { text: string; stepId: string | null; chip: boolean; placeholder: boolean };

// ── runs/ → editor/ ────────────────────────────────────────────────────────────────────────────

/** The Run history tool window: the list; opening a row opens the run window on the right. */
export type RunHistoryWindowProps = {
  automationId: string;
  selectedRunId: string | null;
  onOpenRun: (runId: string) => void;
  onClose: () => void;
};

/** One run's window, on the right. The editor draws the run's state on the canvas from `onRun`. */
export type RunWindowProps = {
  runId: string;
  definition: AutomationDefinition | null;
  canManage: boolean;
  onRun?: (run: AutomationRun | null) => void;
  onClose: () => void;
};

/** The Versions tool window. Viewing one shows it read only on the canvas, with its banner. */
export type VersionsWindowProps = {
  automationId: string | null;
  onView: (version: AutomationVersion | null) => void;
  onClose: () => void;
};

/** The test run as a tool window, and as a dialog when expanded. */
export type TestRunWindowProps = {
  automationId: string | null;
  name: string;
  definition: AutomationDefinition;
  expanded: boolean;
  onExpand: (expanded: boolean) => void;
  onClose: () => void;
};

// ── shared/ ────────────────────────────────────────────────────────────────────────────────────

/** `stopped`: a paused flow that stopped by itself reads Paused; one a person turned off reads Off. */
export type AutomationStatusBadgeProps = { status: AutomationStatus; stopped?: boolean };

/** The automation's icon: a code of `AUTOMATION_ICONS`; null falls back to the trigger's own. */
export type AutomationIconProps = { icon: string | null; trigger?: TriggerSpec | null; size?: 16 | 20 };

/** The noddo AI prompt: a textarea with a hint and "Draft with AI" inside its lower edge. */
export type AiPromptFieldProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string, files: AttachedFile[]) => void;
  busy?: boolean;
  error?: string | null;
  variant?: "page" | "dialog" | "window";
};

// ── editor/ ────────────────────────────────────────────────────────────────────────────────────

/** The editor page: an automation by id, or a new one from a template, a prompt for noddo AI, or nothing. */
export type AutomationEditorProps = {
  automationId?: string | null;
  templateKey?: string | null;
  aiPrompt?: string | null;
  /** "Fix the step" and "See why": open with this step's settings, or this run's window. */
  focusStepId?: string | null;
  focusRunId?: string | null;
};

export type { Automation };
