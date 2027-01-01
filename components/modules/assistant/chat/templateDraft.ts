import type { TemplateAssigneeKind, TemplateItemWrite, TemplateWrite } from "@/models/lifecycle";
import type { TemplateDraft } from "@/models/assistant";

type DraftTask = TemplateDraft["tasks"][number];

export type TemplateStage = { key: "before" | "anchor" | "week" | "after" | "day"; day: number; tasks: DraftTask[] };

const stageKey = (type: TemplateDraft["type"], day: number): TemplateStage["key"] => {
  if (day < 0) return "before";
  if (day === 0) return "anchor";
  if (type === "OFFBOARDING") return "after";
  return day <= 6 ? "week" : "day";
};

/** The map's stages in order: before the day, the day, the first week, then every later day on its own. */
export const stagesOf = ({ type, tasks }: TemplateDraft): TemplateStage[] => {
  const stages: TemplateStage[] = [];
  for (const task of [...tasks].sort((a, b) => a.day - b.day)) {
    const key = stageKey(type, task.day);
    const last = stages[stages.length - 1];
    if (last && last.key === key && (key !== "day" || last.day === task.day)) last.tasks.push(task);
    else stages.push({ key, day: task.day, tasks: [task] });
  }
  return stages;
};

const ASSIGNEE: Record<DraftTask["who"], TemplateAssigneeKind> = {
  NEW_PERSON: "TARGET",
  MANAGER: "ONBOARDING_MANAGER",
  BUDDY: "MENTOR",
  OTHER: "SPECIFIC_USER",
};

const itemOf = (task: DraftTask): TemplateItemWrite => ({
  kind: task.kind,
  title: task.title,
  // Nobody is picked yet, so the task says whom the draft meant.
  description: task.team && task.description ? `${task.team}: ${task.description}` : task.team ?? task.description,
  dueKind: "OFFSET",
  offsetDays: task.day,
  assigneeKind: ASSIGNEE[task.who],
  assigneeUserId: null,
  config: null,
  // A task for somebody not picked yet is kept as unfinished instead of refusing the whole template.
  draft: true,
});

export const templateWriteOf = (draft: TemplateDraft, name: string = draft.name): TemplateWrite => ({
  type: draft.type,
  name,
  description: draft.description,
  items: draft.tasks.map(itemOf),
});
