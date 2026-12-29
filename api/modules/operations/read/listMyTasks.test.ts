import { ForbiddenError } from "@/components/clients/exceptions";
import type { Task, TasksPage } from "@/models/lifecycle";
import { partialMock } from "@/test/types";

const tasksPage = jest.fn();
jest.mock("@/api/modules/lifecycle/services", () => ({
  hrisApiLifecycleService: { tasksPage: (...args: unknown[]) => tasksPage(...args) },
}));

import { withHealthData } from "../healthScope";
import { LIST_LIMIT, NOT_VISIBLE } from "../operation";
import { runOperation } from "../registry";

const task = (i: number, subjectName: string | null = "Anna Berg") =>
  partialMock<Task>({
    id: `t${i}`,
    title: `Task ${i}`,
    kind: "TODO",
    status: "OPEN",
    subject: { id: "u1", name: subjectName },
    dueDate: "2026-12-20",
    dueReached: false,
    processType: "ONBOARDING",
  });

describe("list_my_tasks", () => {
  beforeEach(() => tasksPage.mockReset());

  it("reads the Tasks page's own view, with the person's name beside the id, cut with the total", async () => {
    const tasks = [task(0, null), ...Array.from({ length: LIST_LIMIT + 2 }, (_, i) => task(i + 1))];
    tasksPage.mockResolvedValue(partialMock<TasksPage>({ tasks }));
    const result = (await runOperation("mcp", "list_my_tasks", {})) as { items: unknown[]; total: number; truncated: boolean };
    expect(tasksPage).toHaveBeenCalledWith({ view: "MINE" });
    expect(result.items).toHaveLength(LIST_LIMIT);
    expect(result.total).toBe(LIST_LIMIT + 3);
    expect(result.truncated).toBe(true);
    expect(result.items[0]).toEqual({
      id: "t0",
      title: "Task 0",
      kind: "TODO",
      status: "OPEN",
      about: { id: "u1", name: NOT_VISIBLE },
      dueDate: "2026-12-20",
      dueReached: false,
      processType: "ONBOARDING",
    });
    expect(result.items[1]).toMatchObject({ about: { id: "u1", name: "Anna Berg" } });
  });

  it("does not say that a leave's document is a doctor's note", async () => {
    const note = { ...task(0), title: "Doctor’s note", timeOff: { requestId: "r1", policyName: "Sick leave", policyColor: null, startDate: "2026-12-14", endDate: "2026-12-15" } };
    tasksPage.mockResolvedValue(partialMock<TasksPage>({ tasks: [note] }));
    expect(await runOperation("mcp", "list_my_tasks", {})).toMatchObject({ items: [{ title: "Upload a document" }] });
    const allowed = await withHealthData(true, () => runOperation("panel", "list_my_tasks", {}));
    expect(allowed).toMatchObject({ items: [{ title: "Doctor’s note" }] });
  });

  it("answers a refusal as a result", async () => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    tasksPage.mockRejectedValue(new ForbiddenError("Access denied", { status: 403, code: "E00403" }));
    expect(await runOperation("panel", "list_my_tasks", {})).toMatchObject({ error: { code: "E00403" } });
  });
});
