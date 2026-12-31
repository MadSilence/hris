/** The phase grid's rules, apart from drawing: where a card sits, what a drop does, what a task still lacks. */
import type { DraftReason, ProcessType } from "@/models/lifecycle";
import type { LifecycleT } from "@/components/modules/lifecycle/i18n";
import { phaseOfOffset, type Phase } from "@/components/modules/lifecycle/shared/phaseGrid";
import { assigneeOfLane, laneIdOf, sortDay, timelineOrder, type DraftItem, type Lane } from "./draft";

export type Timing = Pick<DraftItem, "dueKind" | "offsetDays">;

export const phaseOfItem = (type: ProcessType, i: Timing): Phase => phaseOfOffset(type, i.dueKind, i.offsetDays);

/** A phase's first day — where a card dropped into another phase lands. */
export const firstDayOf = (phase: Phase): Timing => {
  switch (phase) {
    case "BEFORE_START":
    case "BY_LAST_DAY":
      return { dueKind: "OFFSET", offsetDays: -1 };
    case "DAY_1":
    case "LAST_DAY":
      return { dueKind: "OFFSET", offsetDays: 0 };
    case "WEEK_1":
    case "AFTER_LAST_DAY":
      return { dueKind: "OFFSET", offsetDays: 1 };
    case "MONTH_1":
      return { dueKind: "OFFSET", offsetDays: 7 };
    case "LATER":
      return { dueKind: "OFFSET", offsetDays: 31 };
  }
};

/** One cell's cards, in timeline order; one day keeps the order the template holds them in. */
export const cellItems = (items: DraftItem[], type: ProcessType, laneId: string, phase: Phase): DraftItem[] =>
  items.filter((i) => laneIdOf(i) === laneId && phaseOfItem(type, i) === phase).sort(timelineOrder);

export type DropTarget = {
  lane: Lane;
  phase: Phase;
  /** Dropped onto this card: the task takes its day and goes just before it. */
  beforeKey?: string | null;
};

/**
 * A card dropped somewhere: another row gives it to that person; another phase moves it to the phase's first day;
 * onto a card it takes that card's day and goes before it — the manual order within a day. Nothing else changes.
 */
export const moveTask = (items: DraftItem[], type: ProcessType, key: string, target: DropTarget): DraftItem[] => {
  const moving = items.find((i) => i.key === key);
  if (!moving || target.beforeKey === key) return items;
  const anchor = target.beforeKey ? items.find((i) => i.key === target.beforeKey) : undefined;
  const timing: Timing = anchor
    ? { dueKind: anchor.dueKind, offsetDays: anchor.offsetDays }
    : phaseOfItem(type, moving) === target.phase ? { dueKind: moving.dueKind, offsetDays: moving.offsetDays } : firstDayOf(target.phase);
  const sameLane = laneIdOf(moving) === target.lane.id;
  const moved: DraftItem = { ...moving, ...timing, ...(sameLane ? {} : assigneeOfLane(target.lane)) };
  const rest = items.filter((i) => i.key !== key);
  const at = anchor ? rest.findIndex((i) => i.key === anchor.key) : -1;
  return at < 0 ? [...rest, moved] : [...rest.slice(0, at), moved, ...rest.slice(at)];
};

/** A task it waits for that falls later than it — said on the card, never a refusal. */
export const laterPredecessor = (items: DraftItem[], item: DraftItem): DraftItem | null =>
  items.find((other) => item.waitsFor.includes(other.key) && sortDay(other) > sortDay(item)) ?? null;

/**
 * The first thing an unfinished task lacks — the backend's own order, so the card says what the saved template
 * will say. Null for a finished task. `signable`: the document templates that can go out for signature, null while they
 * load; `unreadyForms`: the forms that could not be sent as they are, likewise.
 */
export const draftReasonOf = (
  i: DraftItem,
  signable: ReadonlySet<string> | null = null,
  unreadyForms: ReadonlySet<string> | null = null,
): DraftReason | null => {
  if (!i.title.trim()) return "NO_TITLE";
  if (i.assigneeKind === "SPECIFIC_USER" && !i.assigneeUserId) return "NO_PERSON";
  if (i.kind === "FILL_FIELDS" && i.attributeIds.length === 0) return "NO_FIELDS";
  if (i.kind === "ACKNOWLEDGE" && i.materials.length === 0) return "NO_MATERIAL";
  if (i.kind === "QUESTIONNAIRE" && !i.formId) return "NO_FORM";
  if (i.kind === "QUESTIONNAIRE" && i.formId && unreadyForms?.has(i.formId)) return "FORM_NOT_READY";
  if (i.kind === "SIGN" && !i.templateId) return "NO_DOCUMENT_TEMPLATE";
  if (i.kind === "SIGN" && i.templateId && signable && !signable.has(i.templateId)) return "DOCUMENT_NOT_SIGNABLE";
  return null;
};

/** The new person's own task before the anchor day: the joiner does it on their link page. */
export const onLinkPage = (type: ProcessType, i: Pick<DraftItem, "assigneeKind" | "dueKind" | "offsetDays">): boolean =>
  type === "ONBOARDING" && i.assigneeKind === "TARGET" && (i.dueKind === "BEFORE_START" || (i.offsetDays ?? 0) < 0);

/** How the task window says a day: a number and a direction — before, after, on, or by the anchor. */
export type Direction = "BEFORE" | "AFTER" | "ON" | "BY";

export const directionOf = (i: Timing): Direction => {
  if (i.dueKind === "BEFORE_START") return "BY";
  const n = i.offsetDays ?? 0;
  return n < 0 ? "BEFORE" : n > 0 ? "AFTER" : "ON";
};

export const timingOf = (direction: Direction, days: number): Timing => {
  const n = Math.max(1, Math.round(days) || 1);
  switch (direction) {
    case "BY": return { dueKind: "BEFORE_START", offsetDays: null };
    case "ON": return { dueKind: "OFFSET", offsetDays: 0 };
    case "BEFORE": return { dueKind: "OFFSET", offsetDays: -n };
    case "AFTER": return { dueKind: "OFFSET", offsetDays: n };
  }
};

/** The card's due pill: "10 days before", "Day 1", "By the start day" — an offboarding counts from its last day. */
export const dueText = (t: LifecycleT, type: ProcessType, i: Timing): string => {
  const leaving = type === "OFFBOARDING";
  if (i.dueKind === "BEFORE_START") return leaving ? t("due.byLastDay") : t("due.byStartDay");
  const n = i.offsetDays ?? 0;
  if (n === 0) return leaving ? t("due.lastDay") : t("due.dayOne");
  return n < 0 ? t("templateEditor.dueBefore", { count: -n }) : t("templateEditor.dueAfter", { count: n });
};
