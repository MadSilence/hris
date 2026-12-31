import type { Operation, OperationError } from "../operation";
import type { ProcessType } from "@/models/lifecycle";

/** Who does a drafted task. `OTHER` is a person the draft cannot name — somebody in IT or HR, picked in the editor. */
export const DRAFT_DOERS = ["NEW_PERSON", "MANAGER", "BUDDY", "OTHER"] as const;
export type DraftDoer = (typeof DRAFT_DOERS)[number];

/** The other task types need something the model cannot supply: a form, a document, a profile field, a file to read. */
export const DRAFT_TASK_KINDS = ["TODO", "DOCUMENT"] as const;
export type DraftTaskKind = (typeof DRAFT_TASK_KINDS)[number];

const PROCESS_TYPES = ["ONBOARDING", "OFFBOARDING"] as const satisfies readonly ProcessType[];

const MAX_TASKS = 40;
const NAME_MAX = 200;
const DESCRIPTION_MAX = 2000;
const TITLE_MAX = 200;
const TEAM_MAX = 60;
const DAYS_MAX = 365;

type DraftTaskArgs = { title: string; day: number; who: DraftDoer; team?: string; kind?: DraftTaskKind; description?: string };
type DraftTemplateArgs = { type: ProcessType; name: string; description?: string; tasks: DraftTaskArgs[] };

export type TemplateDraftTask = {
  title: string;
  /** Days from the start day, or from the last working day of an offboarding; negative is before it. */
  day: number;
  who: DraftDoer;
  /** Who an `OTHER` is, in the person's words: "IT". */
  team: string | null;
  kind: DraftTaskKind;
  description: string | null;
};

/** A Lifecycle template drafted in the chat, its tasks in the order of their days. */
export type TemplateDraftCard = { type: ProcessType; name: string; description: string | null; tasks: TemplateDraftTask[] };

const clean = (value: string | undefined, max: number): string => (value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const orNull = (value: string): string | null => (value === "" ? null : value);
const refused = (message: string): OperationError => ({ error: { code: "INVALID_ARGUMENTS", message } });

/** The draft as the handler builds it, or the sentence that says why there is none. */
export const normaliseTemplateDraft = (args: DraftTemplateArgs): TemplateDraftCard | OperationError => {
  const name = clean(args.name, NAME_MAX);
  if (!name) return refused("The template needs a name.");
  const tasks: TemplateDraftTask[] = [];
  for (const task of args.tasks.slice(0, MAX_TASKS)) {
    const title = clean(task.title, TITLE_MAX);
    if (!title) continue;
    if (task.who === "BUDDY" && args.type === "OFFBOARDING") {
      return refused(`"${title}" is for a buddy, and an offboarding has none. Give it to somebody else.`);
    }
    tasks.push({
      title,
      day: task.day,
      who: task.who,
      team: task.who === "OTHER" ? orNull(clean(task.team, TEAM_MAX)) : null,
      kind: task.kind ?? "TODO",
      description: orNull((task.description ?? "").trim().slice(0, DESCRIPTION_MAX)),
    });
  }
  if (tasks.length === 0) return refused("The template needs at least one task with its title.");
  return {
    type: args.type,
    name,
    description: orNull((args.description ?? "").trim().slice(0, DESCRIPTION_MAX)),
    tasks: tasks.sort((a, b) => a.day - b.day),
  };
};

/** A template a draft tool returned: drawn as its card, stored nowhere until the person opens it in the editor. */
export const templateDraftOf = (value: unknown): TemplateDraftCard | null => {
  if (typeof value !== "object" || value === null || !("template" in value)) return null;
  const t = (value as { template?: Partial<TemplateDraftCard> }).template;
  return t && typeof t.name === "string" && (PROCESS_TYPES as readonly unknown[]).includes(t.type) && Array.isArray(t.tasks)
    ? { type: t.type as ProcessType, name: t.name, description: t.description ?? null, tasks: t.tasks }
    : null;
};

/**
 * Drafts an onboarding or offboarding template as a card. The editor works on a template that exists, so it is
 * created, as the person, when they open it there.
 */
export const draftTemplate: Operation<DraftTemplateArgs> = {
  name: "draft_lifecycle_template",
  description:
    "Drafts a Lifecycle template — the tasks of an onboarding or an offboarding, each with its day and who does it (\"make an onboarding template for engineers\", \"a checklist for when somebody leaves\"). Use it when the person asks for an onboarding or offboarding plan, checklist or template to reuse; one task for one person is propose_task. Shown as a card the person opens in the template editor; nothing is created until they open it. Write every text in the person's language, short and plain: type, name (a few words), and the tasks. Each task: title (starts with a verb), day (a whole number counted from the start day, or from the last working day of an offboarding: -5 is five days before, 0 is the day itself, 30 is thirty days after), who (NEW_PERSON — the joiner or the leaver; MANAGER; BUDDY — onboarding only; OTHER — somebody else, with team saying who in a word or two, such as IT or HR; the person picks them by name in the editor), kind (TODO, or DOCUMENT when a file is to be uploaded), and an optional description of one sentence. Keep to what the person asked for and the few tasks such a plan always needs. Forms to fill in, documents to sign or read and profile fields are added in the editor: say so when the person wants them.",
  kind: "propose",
  doors: ["panel"],
  health: "none",
  inputSchema: {
    type: "object",
    properties: {
      type: { type: "string", enum: PROCESS_TYPES },
      name: { type: "string", maxLength: NAME_MAX },
      description: { type: "string", maxLength: DESCRIPTION_MAX },
      tasks: {
        type: "array",
        maxItems: MAX_TASKS,
        items: {
          type: "object",
          properties: {
            title: { type: "string", maxLength: TITLE_MAX },
            day: { type: "integer", minimum: -DAYS_MAX, maximum: DAYS_MAX },
            who: { type: "string", enum: DRAFT_DOERS },
            team: { type: "string", maxLength: TEAM_MAX },
            kind: { type: "string", enum: DRAFT_TASK_KINDS },
            description: { type: "string", maxLength: DESCRIPTION_MAX },
          },
          required: ["title", "day", "who"],
          additionalProperties: false,
        },
      },
    },
    required: ["type", "name", "tasks"],
    additionalProperties: false,
  },
  handler: async (args) => {
    const template = normaliseTemplateDraft(args);
    if ("error" in template) return template;
    return { template, note: "Shown to the person as a card. Nothing is created until they open it in the template editor." };
  },
};
