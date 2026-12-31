import { partialMock } from "@/test/types";
import type { Task } from "@/models/lifecycle";
import type { WaitingOnMe } from "@/models/notifications";
import { waitingCount, waitingItems, withAnswered, type KeptAnswer, type WaitingItem } from "./waitingItems";

const item = (id: string): WaitingItem => ({
  card: { key: `task:${id}`, group: "DO", kind: "TASK", task: partialMock<Task>({ id, title: id }) },
  request: null, flow: null, test: false,
});
const kept = (id: string, at: number, how: KeptAnswer["how"]): [string, KeptAnswer] => [`task:${id}`, { item: item(id), at, how }];

describe("the rows of what waits", () => {
  it("puts an answered row back where it stood, once the server leaves it out", () => {
    const answers = new Map([kept("b", 1, "approved"), kept("d", 3, "done")]);
    expect(withAnswered([item("a"), item("c")], answers).map((i) => i.card.key)).toEqual(["task:a", "task:b", "task:c", "task:d"]);
    expect(withAnswered([item("a"), item("b")], new Map([kept("b", 1, "approved")]))).toHaveLength(2);
  });

  it("counts an answer until its Undo is over, and never one declined or answered by somebody else", () => {
    expect(waitingCount([item("a")], new Map([kept("b", 1, "approved")]))).toBe(2);
    expect(waitingCount([item("a"), item("b")], new Map([kept("b", 1, "approved")]))).toBe(2);
    expect(waitingCount([item("a")], new Map([kept("b", 1, "declined")]))).toBe(1);
    expect(waitingCount([item("a"), item("b")], new Map([kept("b", 1, "gone")]))).toBe(1);
  });

  it("marks what a test run made and names the flow that asks", () => {
    const task = partialMock<Task>({ id: "t1", title: "Approve", kind: "APPROVE_AUTOMATION" });
    const [own] = waitingItems(
      [{ key: "task:t1", group: "DECIDE", kind: "AUTOMATION", task }],
      partialMock<WaitingOnMe>({ taskFlows: { t1: "New hire" }, testRuns: [{ automationId: "f", flowName: "New hire", count: 1, refIds: ["t1"], leaving: false }] }),
    );
    expect(own).toMatchObject({ flow: "New hire", test: true });
  });
});
