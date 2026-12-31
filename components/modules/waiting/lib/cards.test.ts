import { partialMock } from "@/test/types";
import { TASK_KINDS, type Task } from "@/models/lifecycle";
import { taskHref } from "./cards";
import { buildDeck } from "./deck";

const task = (over: Partial<Task>) =>
  partialMock<Task>({ id: "t1", status: "OPEN", title: "Task", dueDate: null, processId: null, subject: { id: "u1", name: "Lena" }, ...over });

describe("a task that waits", () => {
  it.each(TASK_KINDS)("of the kind %s has one card and a link", (kind) => {
    const asked = task({ kind });
    expect(buildDeck({ requests: [], tasks: [asked], skipped: [] })).toHaveLength(1);
    expect(taskHref(asked)).toMatch(/^\//);
  });

  it("opens where it is done", () => {
    expect(taskHref(task({ kind: "QUESTIONNAIRE", formRecipientId: "f1" }))).toBe("/forms/answer/f1");
    expect(taskHref(task({ kind: "SIGN", envelopeId: "e1" }))).toBe("/documents/sign/e1");
    expect(taskHref(task({ kind: "DOCUMENT" }))).toBe("/organization/people/u1/documents?request=t1");
    expect(taskHref(task({ kind: "REVIEW" }))).toBe("/reviews/write/by-task/t1");
    expect(taskHref(task({ kind: "APPROVE_PEERS" }))).toBe("/reviews/steps/by-task/t1");
  });

  it("opens its own window while there is nothing to answer, sign or upload to", () => {
    const own = taskHref(task({ kind: "TODO" }));
    expect(taskHref(task({ kind: "QUESTIONNAIRE" }))).toBe(own);
    expect(taskHref(task({ kind: "SIGN" }))).toBe(own);
    expect(taskHref(task({ kind: "DOCUMENT", processId: "p1" }))).toBe(own);
  });
});
