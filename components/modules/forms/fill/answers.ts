import type { Answer, Answers, FileAnswer, FormQuestion } from "@/models/forms";
import { answerShape, isBlank, isRequired, visibleQuestions } from "@/models/forms/questions";

/** Why a question stops Submit. A file's own trouble (too big, refused) carries its sentence. */
export type Problem = { kind: "REQUIRED" } | { kind: "NOT_A_NUMBER" } | { kind: "FILE"; message: string };

const NUMBER = /^-?\d+(\.\d+)?$/;

/** A number as the field hands it up: the stored form "1200.5", which the number field writes whatever the language. */
export const isNumberText = (value: Answer | undefined): boolean =>
  typeof value === "number" ? Number.isFinite(value) : typeof value === "string" && NUMBER.test(value.trim());

export const isFileAnswer = (value: Answer | undefined): value is FileAnswer =>
  typeof value === "object" && value !== null && !Array.isArray(value) && typeof (value as FileAnswer).fileId === "string";

/**
 * Answers as the controls hold them, from the wire: a number becomes the text its field edits, a scale a number.
 * Answers to questions the form no longer has are dropped.
 */
export const fromWire = (questions: FormQuestion[], wire: Answers | null | undefined): Answers => {
  const out: Answers = {};
  if (!wire) return out;
  for (const q of questions) {
    const value = wire[q.id];
    if (value === undefined || value === null) continue;
    if (answerShape(q) === "NUMBER" && typeof value === "number") out[q.id] = String(value);
    else if (q.type === "SCALE" && typeof value === "string") out[q.id] = Number(value);
    else out[q.id] = value;
  }
  return out;
};

/**
 * Answers as the server reads them. A draft keeps the answers to hidden questions too, so a condition flipped back
 * finds them again; a submission sends only what is shown. Blank answers are left out — the server treats a missing
 * answer and a blank one alike. A number goes as its text: the server reads it exactly, without float rounding.
 */
export const toWire = (questions: FormQuestion[], answers: Answers, { onlyVisible }: { onlyVisible: boolean }): Answers => {
  const out: Answers = {};
  for (const q of onlyVisible ? visibleQuestions(questions, answers) : questions) {
    const value = answers[q.id];
    if (isBlank(value)) continue;
    if (typeof value === "string") out[q.id] = answerShape(q) === "NUMBER" ? value.trim() : value;
    else if (isFileAnswer(value)) out[q.id] = { fileId: value.fileId, name: value.name, size: value.size };
    else out[q.id] = value;
  }
  return out;
};

/** What stops Submit, per shown question, in the form's order. `fileIssues` is a file question's own refusal. */
export const problemsOf = (
  questions: FormQuestion[],
  answers: Answers,
  fileIssues: Record<string, string | undefined> = {},
): Map<string, Problem> => {
  const out = new Map<string, Problem>();
  for (const q of visibleQuestions(questions, answers)) {
    const value = answers[q.id];
    const fileIssue = fileIssues[q.id];
    if (q.type === "FILE" && fileIssue) out.set(q.id, { kind: "FILE", message: fileIssue });
    else if (isBlank(value)) {
      if (isRequired(q)) out.set(q.id, { kind: "REQUIRED" });
    } else if (answerShape(q) === "NUMBER" && !isNumberText(value)) out.set(q.id, { kind: "NOT_A_NUMBER" });
  }
  return out;
};

/** The line beside Submit: only missing answers say so; any other trouble asks for another look at all of them. */
export const summaryOf = (problems: Map<string, Problem>): { key: "missing" | "lookAgain"; count: number } | null => {
  if (problems.size === 0) return null;
  const onlyMissing = [...problems.values()].every((p) => p.kind === "REQUIRED");
  return { key: onlyMissing ? "missing" : "lookAgain", count: problems.size };
};

/** The options a choice offers: an option left empty in the editor is never shown. */
export const optionsOf = (q: FormQuestion): string[] => (q.options ?? []).filter((o) => o.trim() !== "");
