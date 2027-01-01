import {
  FORM_CATEGORIES,
  type Form,
  type FormCategory,
  type FormHeader,
  type FormQuestion,
  type FormWrite,
  type ProfileField,
  type QuestionType,
} from "@/models/forms";
import { canBeCondition, conditionAnswers, newQuestionId } from "@/models/forms/questions";

/** What the editor holds: the form as it will be saved, without the server's bookkeeping. */
export type Draft = {
  name: string;
  description: string | null;
  category: FormCategory | null;
  colour: string;
  icon: string;
  header: FormHeader;
  headerFileId: string | null;
  questions: FormQuestion[];
};

// The server's own limits, so a field never lets through what a save would refuse.
export const LIMITS = {
  name: 200,
  description: 2000,
  label: 500,
  questionDescription: 2000,
  option: 200,
  options: 50,
  scaleLabel: 60,
  questions: 100,
} as const;

const CHOICE_TYPES: readonly QuestionType[] = ["SINGLE_CHOICE", "MULTIPLE_CHOICE"];
export const isChoice = (type: QuestionType) => CHOICE_TYPES.includes(type);

/** A new form takes the category it was made under; made outside one, it has none until somebody picks it. */
export const categoryOf = (raw: string | null | undefined): FormCategory | null =>
  FORM_CATEGORIES.includes(raw as FormCategory) ? (raw as FormCategory) : null;

export const emptyDraft = (category: FormCategory | null): Draft => ({
  name: "",
  description: null,
  category,
  colour: "ACCENT",
  icon: "TASK",
  header: "COLOR",
  headerFileId: null,
  questions: [],
});

/** A form drafted elsewhere (the assistant), opened before it exists; anything it left out takes a new form's value. */
export const handedDraft = (write: FormWrite, category: FormCategory | null): Draft => ({
  ...emptyDraft(write.category ?? category),
  name: write.name ?? "",
  description: write.description ?? null,
  questions: Array.isArray(write.questions) ? write.questions : [],
});

export const draftOf = (form: Form): Draft => ({
  name: form.name ?? "",
  description: form.description,
  category: form.category,
  colour: form.look.colour,
  icon: form.look.icon,
  header: form.look.header,
  headerFileId: form.look.headerFileId,
  // A question saved without the flag is required, as the server reads it; the editor always says which.
  questions: form.questions.map((q) => ({ ...q, required: q.required !== false })),
});

export const toWrite = (draft: Draft, version: number | null): FormWrite => ({
  ...draft,
  questions: draft.questions.map((q) =>
    q.condition ? { ...q, condition: { questionId: q.condition.questionId, answer: q.condition.answer } } : q,
  ),
  version,
});

export const sameDraft = (a: Draft | null, b: Draft | null): boolean => JSON.stringify(a) === JSON.stringify(b);

export const newQuestion = (type: QuestionType): FormQuestion => ({
  id: newQuestionId(),
  type,
  label: "",
  description: null,
  required: true,
  options: isChoice(type) ? ["", ""] : null,
  field: null,
  scale: type === "SCALE" ? { style: "NUMBERS", low: null, high: null } : null,
  condition: null,
});

/** A new kind of answer for the same question: its text, description, flag and condition stay. */
export const withType = (q: FormQuestion, type: QuestionType): FormQuestion => {
  if (q.type === type) return q;
  const keepsOptions = isChoice(q.type) && isChoice(type);
  return {
    ...q,
    type,
    options: keepsOptions ? q.options : isChoice(type) ? ["", ""] : null,
    field: null,
    scale: type === "SCALE" ? (q.scale ?? { style: "NUMBERS", low: null, high: null }) : null,
  };
};

export const withField = (q: FormQuestion, field: ProfileField): FormQuestion => ({
  ...q,
  field: { attributeId: field.attributeId, name: field.name, shape: field.shape },
  options: field.options.length > 0 ? field.options : null,
});

const isEmptied = (option: string | undefined) => option !== undefined && option.trim() === "";

/** The condition's option was cleared and is being written again: it is known by its place, having no text. */
const waitsOnEmptied = (on: FormQuestion, c: NonNullable<FormQuestion["condition"]>): boolean =>
  c.answer === "" && isChoice(on.type) && (c.optionIndex === undefined ? (on.options ?? []).some(isEmptied) : isEmptied(on.options?.[c.optionIndex]));

/**
 * Drops every condition the server would drop, and one whose answer the earlier question no longer offers: a question
 * may wait only on an earlier one with a fixed set of answers.
 */
export const keepConditionsValid = (questions: FormQuestion[]): FormQuestion[] => {
  const earlier = new Map<string, FormQuestion>();
  let changed = false;
  const out = questions.map((q) => {
    let next = q;
    const c = q.condition;
    if (c) {
      const on = earlier.get(c.questionId);
      if (!on || !canBeCondition(on) || (!conditionAnswers(on).includes(c.answer) && !waitsOnEmptied(on, c))) {
        next = { ...q, condition: null };
        changed = true;
      }
    }
    earlier.set(next.id, next);
    return next;
  });
  return changed ? out : questions;
};

/** The earlier questions a condition on `id` may name, each with an answer to pick, and the one it names already. */
export const conditionCandidates = (questions: FormQuestion[], id: string): FormQuestion[] => {
  const index = questions.findIndex((q) => q.id === id);
  return questions.slice(0, Math.max(index, 0)).filter((q) => canBeCondition(q) && (conditionAnswers(q).length > 0 || q.id === questions[index].condition?.questionId));
};

/** Changes one question as it is now in the list, so two quick edits never undo each other. */
export const patchQuestion = (
  questions: FormQuestion[],
  id: string,
  change: (q: FormQuestion) => FormQuestion,
): FormQuestion[] => keepConditionsValid(questions.map((q) => (q.id === id ? change(q) : q)));

export const moveQuestion = (questions: FormQuestion[], fromId: string, toId: string): FormQuestion[] => {
  const from = questions.findIndex((q) => q.id === fromId);
  const to = questions.findIndex((q) => q.id === toId);
  if (from < 0 || to < 0 || from === to) return questions;
  const out = [...questions];
  const [moved] = out.splice(from, 1);
  out.splice(to, 0, moved);
  return keepConditionsValid(out);
};

export const insertQuestion = (questions: FormQuestion[], q: FormQuestion, after?: string): FormQuestion[] => {
  const index = after ? questions.findIndex((x) => x.id === after) : -1;
  if (index < 0) return [...questions, q];
  return [...questions.slice(0, index + 1), q, ...questions.slice(index + 1)];
};

/** A copy right under it, under a new id; its condition still points at the same earlier question. */
export const duplicateQuestion = (questions: FormQuestion[], id: string): { questions: FormQuestion[]; copyId: string | null } => {
  const source = questions.find((q) => q.id === id);
  if (!source) return { questions, copyId: null };
  const copy: FormQuestion = { ...source, id: newQuestionId(), options: source.options ? [...source.options] : source.options };
  return { questions: insertQuestion(questions, copy, id), copyId: copy.id };
};

/** What Undo needs to put a deleted question back, with the conditions that waited on it. */
export type Removed = {
  question: FormQuestion;
  index: number;
  dependants: { id: string; condition: NonNullable<FormQuestion["condition"]> }[];
};

export const removeQuestion = (questions: FormQuestion[], id: string): { questions: FormQuestion[]; removed: Removed | null } => {
  const index = questions.findIndex((q) => q.id === id);
  if (index < 0) return { questions, removed: null };
  const dependants = questions
    .filter((q) => q.condition?.questionId === id)
    .map((q) => ({ id: q.id, condition: q.condition! }));
  const rest = questions.filter((q) => q.id !== id);
  return { questions: keepConditionsValid(rest), removed: { question: questions[index], index, dependants } };
};

/**
 * Puts a deleted question back where it was in the list as it is now — edits made since stay — and gives the
 * questions that waited on it their condition back, unless they were given another one meanwhile.
 */
export const restoreQuestion = (questions: FormQuestion[], removed: Removed): FormQuestion[] => {
  if (questions.some((q) => q.id === removed.question.id)) return questions;
  const out = [...questions];
  out.splice(Math.min(removed.index, out.length), 0, removed.question);
  const back = new Map(removed.dependants.map((d) => [d.id, d.condition]));
  return keepConditionsValid(out.map((q) => (back.has(q.id) && !q.condition ? { ...q, condition: back.get(q.id)! } : q)));
};

/**
 * An option renamed: a later question waiting on it follows the text, through an empty one too, so typing an option
 * never loses the condition that names it.
 */
export const renameOption = (questions: FormQuestion[], id: string, index: number, value: string): FormQuestion[] => {
  const q = questions.find((x) => x.id === id);
  if (!q?.options || index >= q.options.length) return questions;
  const old = q.options[index];
  const options = q.options.map((o, i) => (i === index ? value : o));
  const stillOffered = options.includes(old);
  const emptied = isEmptied(value);
  const waitsHere = (c: NonNullable<FormQuestion["condition"]>) => {
    if (!isEmptied(old)) return !stillOffered && c.answer === old;
    // A form reopened with an empty option has no place written down: it is told by being the only one.
    return c.answer === "" && (c.optionIndex === undefined ? q.options!.filter(isEmptied).length === 1 : c.optionIndex === index);
  };
  return keepConditionsValid(
    questions.map((x) => {
      if (x.id === id) return { ...x, options };
      if (x.condition?.questionId === id && waitsHere(x.condition)) {
        return { ...x, condition: { questionId: id, answer: emptied ? "" : value, ...(emptied ? { optionIndex: index } : {}) } };
      }
      return x;
    }),
  );
};

export const removeOption = (questions: FormQuestion[], id: string, index: number): FormQuestion[] =>
  keepConditionsValid(
    questions.map((q) => {
      if (q.id === id) return { ...q, options: (q.options ?? []).filter((_, i) => i !== index) };
      const at = q.condition?.questionId === id ? q.condition.optionIndex : undefined;
      if (at === undefined || at < index) return q;
      return { ...q, condition: at === index ? null : { ...q.condition!, optionIndex: at - 1 } };
    }),
  );

export const addOption = (questions: FormQuestion[], id: string): FormQuestion[] =>
  questions.map((q) => (q.id === id && (q.options?.length ?? 0) < LIMITS.options ? { ...q, options: [...(q.options ?? []), ""] } : q));

/** Where Back goes: a path inside the app (`/…`, never `//…`, which a browser reads as another site), else Forms. */
export const backHref = (raw: string | null | undefined): string =>
  raw && raw.startsWith("/") && !raw.startsWith("//") && !raw.startsWith("/\\") ? raw : "/forms";
