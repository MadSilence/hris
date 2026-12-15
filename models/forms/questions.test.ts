import type { FormQuestion } from "./index";
import { missingAnswers, visibleQuestions } from "./questions";

const q = (id: string, rest: Partial<FormQuestion> = {}): FormQuestion => ({ id, type: "SHORT_TEXT", label: id, ...rest });

describe("visibleQuestions", () => {
  const questions = [
    q("happy", { type: "YES_NO" }),
    q("why", { type: "LONG_TEXT", condition: { questionId: "happy", answer: "NO" } }),
    q("detail", { condition: { questionId: "why", answer: "x" } }),
    q("tools", { type: "MULTIPLE_CHOICE", options: ["Mac", "PC"] }),
    q("mac", { condition: { questionId: "tools", answer: "Mac" } }),
  ];

  it("shows a question only after the answer it waits for", () => {
    expect(visibleQuestions(questions, { happy: true }).map((x) => x.id)).toEqual(["happy", "tools"]);
    expect(visibleQuestions(questions, { happy: false }).map((x) => x.id)).toEqual(["happy", "why", "tools"]);
  });

  it("matches one of several choices", () => {
    expect(visibleQuestions(questions, { tools: ["PC", "Mac"] }).map((x) => x.id)).toContain("mac");
  });

  it("names only the required questions shown and blank", () => {
    expect(missingAnswers(questions, { happy: true, tools: [] }).map((x) => x.id)).toEqual(["tools"]);
    expect(missingAnswers([q("a", { required: false })], {})).toEqual([]);
  });
});
