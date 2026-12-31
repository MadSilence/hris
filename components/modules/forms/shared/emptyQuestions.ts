import type { FormQuestion } from "@/models/forms";

/** The questions with no text: a form with one cannot be sent. */
export const emptyQuestions = (questions: readonly FormQuestion[]): string[] =>
  questions.filter((question) => !question.label.trim()).map((question) => question.id);

const SHOW_EMPTY = "showEmpty";

/** The editor, opened at the first question with no text and with every such one marked. */
export const emptyQuestionsHref = (formId: string) => `/forms/${formId}?${SHOW_EMPTY}=1`;

export const asksForEmptyQuestions = (params: Pick<URLSearchParams, "get">) => params.get(SHOW_EMPTY) !== null;
