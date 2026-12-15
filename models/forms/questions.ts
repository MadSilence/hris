import type { Answer, Answers, AnswerShape, FormQuestion } from "./index";

/** The shape an answer takes: a profile field question answers in its field's own shape. */
export const answerShape = (q: FormQuestion): AnswerShape | null => {
  switch (q.type) {
    case "PROFILE_FIELD":
      return q.field?.shape ?? null;
    case "SCALE":
    case "FILE":
      return null;
    default:
      return q.type;
  }
};

/** A question a later one may be shown after: yes/no and choices, a profile field of those shapes too. */
export const canBeCondition = (q: FormQuestion): boolean => {
  const shape = answerShape(q);
  return shape === "YES_NO" || shape === "SINGLE_CHOICE" || shape === "MULTIPLE_CHOICE";
};

export const isRequired = (q: FormQuestion): boolean => q.required !== false;

export const isBlank = (value: Answer | undefined): boolean =>
  value === undefined ||
  value === null ||
  (typeof value === "string" && value.trim() === "") ||
  (Array.isArray(value) && value.length === 0);

const matches = (on: FormQuestion, value: Answer | undefined, expected: string): boolean => {
  if (value === undefined || value === null) return false;
  if (answerShape(on) === "YES_NO") return typeof value === "boolean" && (value ? "YES" : "NO") === expected.toUpperCase();
  if (Array.isArray(value)) return value.some((v) => String(v) === expected);
  return String(value) === expected;
};

/**
 * The questions shown for these answers, in order: one with a condition only while the earlier question is shown and
 * answered so. The server reads the answers by the same rule.
 */
export const visibleQuestions = (questions: FormQuestion[], answers: Answers): FormQuestion[] => {
  const shown = new Set<string>();
  const byId = new Map(questions.map((q) => [q.id, q]));
  const out: FormQuestion[] = [];
  for (const q of questions) {
    const c = q.condition;
    if (c) {
      const on = byId.get(c.questionId);
      if (!on || !shown.has(on.id) || !matches(on, answers[on.id], c.answer)) continue;
    }
    shown.add(q.id);
    out.push(q);
  }
  return out;
};

/** The required questions shown and left blank — what Submit names. */
export const missingAnswers = (questions: FormQuestion[], answers: Answers): FormQuestion[] =>
  visibleQuestions(questions, answers).filter((q) => isRequired(q) && isBlank(answers[q.id]));

/** The answers a condition may name on this question. */
export const conditionAnswers = (q: FormQuestion): string[] =>
  answerShape(q) === "YES_NO" ? ["YES", "NO"] : (q.options ?? []).filter((o) => o.trim() !== "");

export const newQuestionId = (): string =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
      });
