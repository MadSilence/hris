import { summaryInEnglish } from "../english";

const service = {
  tasksPage: jest.fn(), getProcess: jest.fn(), moveTaskDue: jest.fn(), reassignTask: jest.fn(), updateProcessTask: jest.fn(),
};
jest.mock("@/api/modules/lifecycle/services", () => ({
  hrisApiLifecycleService: new Proxy({}, { get: (_t, name: string) => (...a: unknown[]) => service[name as keyof typeof service](...a) }),
}));
jest.mock("@/api/modules/users/services/hrisUsersService", () => ({
  hrisApiUsersService: { getUser: async (id: string) => ({ id, firstName: "Dan", lastName: "Roe" }) },
}));

import { taskChangeKind } from "./taskChange";

const task = (over: Record<string, unknown> = {}) => ({
  id: "t1", title: "Order a laptop", kind: "TODO", status: "OPEN", dueDate: "2026-12-10", canMoveDue: true, processId: null,
  assignee: { id: "u1", name: "Hana Ko" }, subject: { id: "s", name: "Ben Lee" }, ...over,
});
const lists = (mine: unknown[], all: unknown[] | null = null) =>
  service.tasksPage.mockImplementation(async ({ view }: { view: string }) => ({ tasks: view === "ALL" ? all : mine, canSeeAll: all !== null }));

beforeEach(() => jest.clearAllMocks());

describe("propose_task_change", () => {
  it("shows the old and the new day and doer, and changes both in one call", async () => {
    lists([], [task()]);
    const args = { taskId: "t1", dueDate: "2026-12-20", assigneeId: "u2" };
    const preview = await taskChangeKind.preview(args);
    expect(summaryInEnglish(preview)).toEqual({
      title: "Change the task “Order a laptop”",
      changes: [
        { name: "About", from: "", to: "Ben Lee" },
        { name: "Who does it", from: "Hana Ko", to: "Dan Roe" },
        { name: "Due", from: "2026-12-10", to: "2026-12-20" },
      ],
      warnings: [],
    });
    expect(preview.blocked).toBeUndefined();
    await taskChangeKind.apply(args);
    expect(service.reassignTask).toHaveBeenCalledWith("t1", { assigneeUserId: "u2", dueDate: "2026-12-20" });
    expect(service.moveTaskDue).not.toHaveBeenCalled();
  });

  it("moves a day alone through the day's own door", async () => {
    lists([task()]);
    await taskChangeKind.apply({ taskId: "t1", dueDate: "2026-12-20" });
    expect(service.moveTaskDue).toHaveBeenCalledWith("t1", "2026-12-20");
  });

  it("gives a process's task away through the process, and only by who may reassign there", async () => {
    const inProcess = task({ processId: "p1" });
    service.getProcess.mockResolvedValue({ tasks: [inProcess], capabilities: { canReassign: true } });
    const args = { taskId: "t1", processId: "p1", assigneeId: "u2" };
    expect((await taskChangeKind.preview(args)).blocked).toBeUndefined();
    await taskChangeKind.apply(args);
    expect(service.updateProcessTask).toHaveBeenCalledWith("p1", "t1", { assigneeKind: "SPECIFIC_USER", assigneeUserId: "u2", dueDate: null });
    service.getProcess.mockResolvedValue({ tasks: [inProcess], capabilities: { canReassign: false } });
    expect((await taskChangeKind.preview(args)).blocked).toMatch(/may not change/);
  });

  it.each([
    ["a task nobody shows them", [], { dueDate: "2026-12-20" }, /no such open task/],
    ["a closed one", [task({ status: "DONE" })], { dueDate: "2026-12-20" }, /no longer open/],
    ["what is already so", [task()], { dueDate: "2026-12-10", assigneeId: "u1" }, /Nothing would change/],
    ["a date they may not move", [task({ canMoveDue: false })], { dueDate: "2026-12-20" }, /may not change/],
    ["a doer they may not pick", [task({ canMoveDue: false })], { assigneeId: "u2" }, /may not change/],
    ["a document asked of one person", [task({ kind: "SIGN" })], { assigneeId: "u2" }, /cannot be given/],
    ["one written from a private note", [task({ source: "NOTE" })], { assigneeId: "u2" }, /cannot be given/],
  ])("refuses %s", async (_what, mine, change, words) => {
    lists(mine);
    expect((await taskChangeKind.preview({ taskId: "t1", ...change })).blocked).toMatch(words);
  });

  it("goes stale when the task moved meanwhile", async () => {
    lists([task()]);
    const args = { taskId: "t1", dueDate: "2026-12-20" };
    const before = (await taskChangeKind.preview(args)).fingerprint;
    lists([task({ assignee: { id: "u3", name: "Eve" } })]);
    expect((await taskChangeKind.preview(args)).fingerprint).not.toBe(before);
  });
});
