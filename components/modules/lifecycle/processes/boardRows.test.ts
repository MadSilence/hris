import { boardRows, progressOf } from "./boardRows";
import { aProcess, aTask } from "@/test/fixtures/lifecycleProcess";

const peter = { id: "peter", name: "Peter Clark" };
const emma = { id: "emma", name: "Emma Brown" };

describe("boardRows", () => {
  it("puts the mentor's tasks in the onboarding manager's row while there is no mentor", () => {
    const rows = boardRows(aProcess({
      mentor: null,
      tasks: [
        aTask({ id: "a", assigneeKind: "ONBOARDING_MANAGER", assignee: peter }),
        aTask({ id: "b", assigneeKind: "MENTOR", assignee: peter }),
      ],
    }));

    expect(rows.map((row) => row.role)).toEqual(["ONBOARDING_MANAGER"]);
    expect(Object.values(rows[0].cells).flat().map((task) => task?.id).sort()).toEqual(["a", "b"]);
  });

  it("gives a mentor their own row", () => {
    const rows = boardRows(aProcess({
      mentor: emma,
      tasks: [
        aTask({ id: "a", assigneeKind: "ONBOARDING_MANAGER", assignee: peter }),
        aTask({ id: "b", assigneeKind: "MENTOR", assignee: emma }),
      ],
    }));

    expect(rows.map((row) => row.role)).toEqual(["ONBOARDING_MANAGER", "MENTOR"]);
  });
});

describe("progressOf", () => {
  it("counts an open task past its date as overdue, and a waiting one not", () => {
    const tasks = [
      aTask({ id: "a", status: "OPEN", dueDate: "2026-12-01" }),
      aTask({ id: "b", status: "WAITING", dueDate: "2026-12-01" }),
      aTask({ id: "c", status: "OPEN", dueDate: "2026-12-30" }),
    ];

    expect(progressOf({ tasks }, "2026-12-21").overdue).toBe(1);
  });

  it("keeps the count a canceled process had, not what canceling it left", () => {
    const tasks = [aTask({ id: "a", status: "DONE" }), aTask({ id: "b", status: "CANCELLED" }), aTask({ id: "c", status: "CANCELLED" })];

    expect(progressOf({ tasks, canceledOfTasks: 3 }, "2026-12-21")).toMatchObject({ done: 1, total: 3 });
    expect(progressOf({ tasks, canceledOfTasks: null }, "2026-12-21")).toMatchObject({ done: 1, total: 1 });
  });
});
