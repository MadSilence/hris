import type { Operation, OperationError } from "../operation";
import { FORM_CATEGORIES, type FormCategory, type FormQuestion, type QuestionType, type ScaleStyle } from "@/models/forms";
import { newQuestionId } from "@/models/forms/questions";

/**
 * The question types a draft may hold. A profile field question needs a real attribute the model cannot name, a file
 * question is the company's call on what it collects, and a condition is left to the editor, where the person sees what
 * it hangs on.
 */
export const DRAFT_QUESTION_TYPES = [
  "SHORT_TEXT",
  "LONG_TEXT",
  "NUMBER",
  "DATE",
  "YES_NO",
  "SINGLE_CHOICE",
  "MULTIPLE_CHOICE",
  "SCALE",
] as const satisfies readonly QuestionType[];

const MAX_QUESTIONS = 30;
const MAX_OPTIONS = 20;
const NAME_MAX = 200;
const DESCRIPTION_MAX = 2000;
const LABEL_MAX = 500;
const QUESTION_DESCRIPTION_MAX = 500;
const OPTION_MAX = 200;
const SCALE_LABEL_MAX = 60;

type DraftQuestionArgs = {
  label: string;
  type: (typeof DRAFT_QUESTION_TYPES)[number];
  description?: string;
  options?: string[];
  required?: boolean;
  scaleStyle?: ScaleStyle;
  scaleLow?: string;
  scaleHigh?: string;
};

type DraftFormArgs = { name: string; category: FormCategory; description?: string; questions: DraftQuestionArgs[] };

/** A form drafted in the chat, as its card draws it and the editor opens it. */
export type FormDraftCard = { name: string; description: string | null; category: FormCategory; questions: FormQuestion[] };

const clean = (value: string | undefined, max: number): string => (value ?? "").replace(/\s+/g, " ").trim().slice(0, max);

const orNull = (value: string): string | null => (value === "" ? null : value);

const isChoice = (type: QuestionType) => type === "SINGLE_CHOICE" || type === "MULTIPLE_CHOICE";

const isDraftType = (type: unknown): type is DraftQuestionArgs["type"] =>
  (DRAFT_QUESTION_TYPES as readonly unknown[]).includes(type);

const question = (q: DraftQuestionArgs): FormQuestion | string => {
  const label = clean(q.label, LABEL_MAX);
  // The schema already leaves these out; a call that slips past it is refused, not drawn.
  if (!isDraftType(q.type)) return `"${label}" asks for ${String(q.type)}, which a drafted form cannot hold.`;
  const base: FormQuestion = {
    id: newQuestionId(),
    type: q.type,
    label,
    description: orNull(clean(q.description, QUESTION_DESCRIPTION_MAX)),
    required: q.required !== false,
  };
  if (isChoice(q.type)) {
    const options = [...new Set((q.options ?? []).map((o) => clean(o, OPTION_MAX)).filter((o) => o !== ""))].slice(0, MAX_OPTIONS);
    // The editor can save one with fewer, but it cannot be sent: the model is asked for the options now.
    if (options.length < 2) return `"${label}" is a choice and needs at least two options.`;
    return { ...base, options };
  }
  if (q.type === "SCALE") {
    const style = q.scaleStyle ?? "NUMBERS";
    return {
      ...base,
      scale:
        style === "STARS"
          ? { style, low: null, high: null }
          : { style, low: orNull(clean(q.scaleLow, SCALE_LABEL_MAX)), high: orNull(clean(q.scaleHigh, SCALE_LABEL_MAX)) },
    };
  }
  return base;
};

const refused = (message: string): OperationError => ({ error: { code: "INVALID_ARGUMENTS", message } });

/** The draft as the handler builds it, or the sentence that says why there is none. */
export const normaliseFormDraft = (args: DraftFormArgs): FormDraftCard | OperationError => {
  const name = clean(args.name, NAME_MAX);
  if (!name) return refused("The form needs a name.");
  const questions: FormQuestion[] = [];
  for (const q of args.questions.slice(0, MAX_QUESTIONS)) {
    if (!clean(q.label, LABEL_MAX)) continue;
    const built = question(q);
    if (typeof built === "string") return refused(built);
    questions.push(built);
  }
  if (questions.length === 0) return refused("The form needs at least one question with its text.");
  const description = (args.description ?? "").trim().slice(0, DESCRIPTION_MAX);
  return { name, description: orNull(description), category: args.category, questions };
};

/** A form a draft tool returned: drawn as its card, stored nowhere until the person saves it in the editor. */
export const formDraftOf = (value: unknown): FormDraftCard | null => {
  if (typeof value !== "object" || value === null || !("form" in value)) return null;
  const f = (value as { form?: Partial<FormDraftCard> }).form;
  return f &&
    typeof f.name === "string" &&
    typeof f.category === "string" &&
    (FORM_CATEGORIES as readonly string[]).includes(f.category) &&
    Array.isArray(f.questions)
    ? { name: f.name, description: f.description ?? null, category: f.category, questions: f.questions.filter((q) => isDraftType(q?.type)) }
    : null;
};

/**
 * Drafts a form as a card. The form is created only when the person saves it in the form editor, so nothing is
 * stored on the server and nothing waits for Apply.
 */
export const draftForm: Operation<DraftFormArgs> = {
  name: "draft_form",
  description:
    "Drafts a form — a questionnaire or survey people fill in (\"make a welcome survey for new joiners\", \"a feedback form after the offsite\"). Use it when the person asks for a form, questionnaire, survey or checklist of questions to send to people. Shown as a card the person opens in the form editor; nothing is saved until they save it there. Write every text in the person's language, short and plain: name (a few words), category, an optional description of one sentence, and the questions in order. Each question: label (the question as the person filling it in reads it), type, options for SINGLE_CHOICE and MULTIPLE_CHOICE (at least two), required (true unless the person said optional), an optional description (a short hint), and for SCALE a style (NUMBERS from 1 to 5 with optional end labels, or STARS). A draft asks for no files: when the person wants an attachment, tell them to add a file question in the editor. Answers that belong in the profile (an office, a T-shirt size) are asked as ordinary questions; the person links them to profile fields in the editor.",
  kind: "propose",
  doors: ["panel"],
  health: "none",
  inputSchema: {
    type: "object",
    properties: {
      name: { type: "string", maxLength: NAME_MAX },
      category: { type: "string", enum: FORM_CATEGORIES },
      description: { type: "string", maxLength: DESCRIPTION_MAX },
      questions: {
        type: "array",
        maxItems: MAX_QUESTIONS,
        items: {
          type: "object",
          properties: {
            label: { type: "string", maxLength: LABEL_MAX },
            type: { type: "string", enum: DRAFT_QUESTION_TYPES },
            description: { type: "string", maxLength: QUESTION_DESCRIPTION_MAX },
            options: { type: "array", items: { type: "string", maxLength: OPTION_MAX }, maxItems: MAX_OPTIONS },
            required: { type: "boolean" },
            scaleStyle: { type: "string", enum: ["NUMBERS", "STARS"] },
            scaleLow: { type: "string", maxLength: SCALE_LABEL_MAX },
            scaleHigh: { type: "string", maxLength: SCALE_LABEL_MAX },
          },
          required: ["label", "type"],
          additionalProperties: false,
        },
      },
    },
    required: ["name", "category", "questions"],
    additionalProperties: false,
  },
  handler: async (args) => {
    const form = normaliseFormDraft(args);
    if ("error" in form) return form;
    return { form, note: "Shown to the person as a card. Nothing is saved until they save it in the form editor." };
  },
};
