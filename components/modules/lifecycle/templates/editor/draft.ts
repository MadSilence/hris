/**
 * The editor's working copy of a template and its non-drawing rules. A card's place is derived from the task (phase
 * from the due offset, row from the assignee), never stored — the grid and the task window edit one shape.
 */
import {
  type AccessProblem,
  type AssigneeProblem,
  type Material,
  type DueKind,
  type LinkPage,
  type ProcessType,
  type TaskKind,
  type Template,
  type TemplateAssigneeKind,
  type TemplateItemWrite,
  type TemplateWrite,
} from "@/models/lifecycle";
import { assigneeKindText, type LifecycleT } from "@/components/modules/lifecycle/i18n";

export type DraftItem = {
  /** The item's id when it exists, `new-N` when it was added here. What "waits for" names. */
  key: string;
  kind: TaskKind;
  title: string;
  description: string;
  dueKind: DueKind;
  /** Null exactly when `dueKind` is BEFORE_START. Calendar days from the anchor day. */
  offsetDays: number | null;
  assigneeKind: TemplateAssigneeKind;
  assigneeUserId: string | null;
  assigneeName: string | null;
  assigneeProblem: AssigneeProblem | null;
  attributeIds: string[];
  /** DOCUMENT: the file's category. TODO: when set, the to-do requires a file of it. */
  categoryId: string | null;
  /** HR's files, links and handbook pages, on any kind (pages on an acknowledgement only). */
  materials: Material[];
  /** QUESTIONNAIRE: the company's form it sends. */
  formId: string | null;
  /** SIGN: the document template made and sent when the task opens. */
  templateId?: string | null;
  /** Keys of the tasks this one waits for. */
  waitsFor: string[];
  /** A named person who cannot do it for anybody — read from the saved template, not worked out here. */
  accessProblem?: AccessProblem | null;
  /** Fields the task has to ask for, as the server says: they cannot be taken off it. */
  lockedAttributeIds?: string[];
};

export type TemplateDraft = {
  name: string;
  description: string;
  items: DraftItem[];
  /** What the joiner's page shows beside the tasks; null for an offboarding. */
  linkPage?: LinkPage | null;
};

let newKeySeq = 0;
export const newItemKey = () => `new-${++newKeySeq}`;

export const draftFromTemplate = (template: Template): TemplateDraft => ({
  name: template.name,
  description: template.description ?? "",
  linkPage: template.linkPage?.page ?? null,
  items: template.items.map((i) => ({
    key: i.id,
    kind: i.kind,
    title: i.title ?? "",
    description: i.description ?? "",
    dueKind: i.dueKind,
    offsetDays: i.dueKind === "BEFORE_START" ? null : i.offsetDays ?? 0,
    // A template never holds LINE_MANAGER — the backend refuses it — so this narrowing is safe.
    assigneeKind: i.assigneeKind === "LINE_MANAGER" ? "ONBOARDING_MANAGER" : i.assigneeKind,
    assigneeUserId: i.assigneeUserId,
    assigneeName: i.assigneeName,
    assigneeProblem: i.assigneeProblem,
    attributeIds: i.config?.attributeIds ?? [],
    categoryId: i.config?.categoryId ?? null,
    materials: i.config?.materials ?? [],
    formId: i.config?.formId ?? null,
    templateId: i.config?.templateId ?? null,
    accessProblem: i.accessProblem ?? null,
    lockedAttributeIds: i.lockedAttributeIds ?? [],
    waitsFor: (i.waitsFor ?? []).filter((id) => template.items.some((other) => other.id === id)),
  })),
});

/** The order along the timeline: by day, "by the start day" just before Day 1; one day keeps its own order. */
export const timelineOrder = (a: DraftItem, b: DraftItem) => sortDay(a) - sortDay(b);
export const sortDay = (i: Pick<DraftItem, "dueKind" | "offsetDays">) => (i.dueKind === "BEFORE_START" ? -0.5 : i.offsetDays ?? 0);

export const draftToWrite = (type: ProcessType, draft: TemplateDraft, version?: number): TemplateWrite => ({
  type,
  name: draft.name.trim(),
  description: draft.description.trim() || null,
  items: [...draft.items].sort(timelineOrder).map(itemToWrite),
  ...(version !== undefined ? { version } : {}),
});

// Every item goes as a possible draft: an unfinished task is kept, never refused, and one that is finished
// saves as an ordinary task all the same.
const itemToWrite = (i: DraftItem): TemplateItemWrite => ({
  key: i.key,
  kind: i.kind,
  title: i.title.trim(),
  description: i.description.trim() || null,
  dueKind: i.dueKind,
  offsetDays: i.dueKind === "BEFORE_START" ? null : i.offsetDays ?? 0,
  assigneeKind: i.assigneeKind,
  assigneeUserId: i.assigneeKind === "SPECIFIC_USER" ? i.assigneeUserId : null,
  config: configOf(i),
  waitsFor: i.waitsFor,
  draft: true,
});

/** What the kind needs, and the material any kind may carry — the backend drops what a kind does not use. */
const configOf = (i: DraftItem): TemplateItemWrite["config"] => {
  // A handbook page is read and agreed to: only an acknowledgement keeps one.
  const kept = i.kind === "ACKNOWLEDGE" ? i.materials : i.materials.filter((m) => m.type !== "PAGE");
  const materials = kept.length ? kept : null;
  switch (i.kind) {
    case "FILL_FIELDS": return { attributeIds: i.attributeIds, materials };
    // No category: one an older template carried is dropped with its next save.
    case "DOCUMENT": return { materials };
    case "TODO": return { categoryId: i.categoryId, materials };
    case "QUESTIONNAIRE": return { formId: i.formId, materials };
    case "SIGN": return { templateId: i.templateId ?? null, materials };
    default: return { materials };
  }
};

export const sameLinkPage = (a: TemplateDraft, b: TemplateDraft) => JSON.stringify(a.linkPage ?? null) === JSON.stringify(b.linkPage ?? null);

/** Two drafts say the same thing — what the dirty guard asks. */
export const sameDraft = (a: TemplateDraft, b: TemplateDraft) =>
  sameLinkPage(a, b) && JSON.stringify(draftToWrite("ONBOARDING", a)) === JSON.stringify(draftToWrite("ONBOARDING", b));

// ── rows ─────────────────────────────────────────────────────────────────────────────────────

/** "TARGET", "ONBOARDING_MANAGER", "MENTOR", or "USER:<id>" — one row per named person used. */
export type LaneId = string;

export type Lane = {
  id: LaneId;
  assigneeKind: TemplateAssigneeKind;
  userId: string | null;
  label: string;
  problem: AssigneeProblem | null;
};

export const laneIdOf = (i: Pick<DraftItem, "assigneeKind" | "assigneeUserId">): LaneId =>
  i.assigneeKind === "SPECIFIC_USER" ? `USER:${i.assigneeUserId ?? ""}` : i.assigneeKind;

/**
 * The rows down the side: the new person, the onboarding manager and (onboarding only) the mentor always, then one
 * per named person — in the order they first appear, then the ones added here that hold no task yet. There is no line
 * manager row: a template's manager is the process's onboarding manager.
 */
export const deriveLanes = (items: DraftItem[], t: LifecycleT, extra: Lane[] = [], type?: ProcessType): Lane[] => {
  const roles: TemplateAssigneeKind[] = type === "OFFBOARDING"
    ? ["TARGET", "ONBOARDING_MANAGER"]
    : ["TARGET", "ONBOARDING_MANAGER", "MENTOR"];
  const lanes: Lane[] = roles.map((kind) => ({
    id: kind, assigneeKind: kind, userId: null, label: assigneeKindText(t, kind, type), problem: null,
  }));
  const seen = new Set(lanes.map((l) => l.id));
  for (const i of items) {
    const id = laneIdOf(i);
    if (seen.has(id)) continue;
    seen.add(id);
    lanes.push({
      id,
      assigneeKind: i.assigneeKind,
      userId: i.assigneeUserId,
      label: i.assigneeKind !== "SPECIFIC_USER"
        ? assigneeKindText(t, i.assigneeKind, type)
        : i.assigneeUserId ? i.assigneeName || t("canvas.namedPerson") : t("canvas.nobodyChosen"),
      problem: i.assigneeKind === "SPECIFIC_USER" ? (i.assigneeUserId ? i.assigneeProblem : "MISSING") : null,
    });
  }
  for (const l of extra) {
    if (seen.has(l.id)) continue;
    seen.add(l.id);
    lanes.push(l);
  }
  return lanes;
};

/** What a task becomes when it is moved into a row: its assignee. */
export const assigneeOfLane = (lane: Lane): Pick<DraftItem, "assigneeKind" | "assigneeUserId" | "assigneeName" | "assigneeProblem"> => ({
  assigneeKind: lane.assigneeKind,
  assigneeUserId: lane.assigneeKind === "SPECIFIC_USER" ? lane.userId : null,
  assigneeName: lane.assigneeKind === "SPECIFIC_USER" ? lane.label : null,
  assigneeProblem: lane.assigneeKind === "SPECIFIC_USER" ? lane.problem : null,
});

// ── waiting ──────────────────────────────────────────────────────────────────────────────────

/**
 * Would `key` waiting for `on` close a circle? True when `on` already waits, through any number of tasks, for `key`
 * — or is `key` itself. The backend refuses a circle too; this keeps the editor from offering one.
 */
export const wouldCreateCycle = (items: DraftItem[], key: string, on: string): boolean => {
  if (key === on) return true;
  const byKey = new Map(items.map((i) => [i.key, i]));
  const stack = [on];
  const seen = new Set<string>();
  while (stack.length) {
    const next = stack.pop() as string;
    if (next === key) return true;
    if (seen.has(next)) continue;
    seen.add(next);
    stack.push(...(byKey.get(next)?.waitsFor ?? []));
  }
  return false;
};

/** A task removed takes its "waits for" with it, both ways. */
export const removeItem = (items: DraftItem[], key: string): DraftItem[] =>
  items.filter((i) => i.key !== key).map((i) => ({ ...i, waitsFor: i.waitsFor.filter((k) => k !== key) }));

/**
 * What stops a save as things stand — an unfinished task is not one, it saves as a draft. Only what the server would
 * refuse even of a draft: no template name, a to-do asking for a file of no category, a Sign task out of the person's
 * row.
 */
export const draftProblems = (draft: TemplateDraft, t: LifecycleT): string[] => {
  const problems: string[] = [];
  if (!draft.name.trim()) problems.push(t("draftProblems.noName"));
  draft.items.forEach((i) => {
    const title = i.title.trim() || t("shared.untitledTask");
    if (i.kind === "TODO" && i.categoryId === "") problems.push(t("draftProblems.chooseCategory", { title }));
    else if (i.kind === "SIGN" && i.assigneeKind !== "TARGET") problems.push(t("draftProblems.signByPerson", { title }));
  });
  return problems;
};
