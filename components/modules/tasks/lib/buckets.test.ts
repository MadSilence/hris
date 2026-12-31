import type { Task } from "@/models/lifecycle";
import { addDays, byMonth } from "@/lib/date";
import { bucketTasks, columnDays, columnOf, isLate, nextMondayOf, weekEndOf } from "./buckets";

const task = (id: string, dueDate: string | null, over: Partial<Task> = {}): Task => ({
  id,
  kind: "TODO",
  title: id,
  description: null,
  status: "OPEN",
  dueKind: "OFFSET",
  dueDate,
  dueReached: false,
  subject: { id: "anna", name: "Anna Miller" },
  assigneeKind: "TARGET",
  assignee: { id: "anna", name: "Anna Miller" },
  processId: null,
  processType: null,
  fields: null,
  category: null,
  completedAt: null,
  waitingFor: [],
  materials: [],
  formRecipientId: null,
  commentCount: 0,
  ...over,
});

// The boards' week: today is Wed 25 Nov 2026.
const WED = "2026-11-25";

describe("the week's days", () => {
  it("ends this week on Sunday, whatever day today is", () => {
    expect(weekEndOf(WED)).toBe("2026-11-29");
    expect(weekEndOf("2026-11-29")).toBe("2026-11-29");
    expect(weekEndOf("2026-11-30")).toBe("2026-12-06");
  });

  it("names the next Monday — a week on from a Monday", () => {
    expect(nextMondayOf(WED)).toBe("2026-11-30");
    expect(nextMondayOf("2026-11-30")).toBe("2026-12-07");
  });

  it("moves across a month and a year", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("has no This week once tomorrow is Sunday", () => {
    expect(columnDays(WED).thisWeek).toEqual({ from: "2026-11-27", to: "2026-11-29" });
    expect(columnDays("2026-11-28").thisWeek).toBeNull();
    expect(columnDays("2026-11-29").thisWeek).toBeNull();
  });

  it("ends the week on Saturday where it starts on Sunday", () => {
    expect(weekEndOf(WED, 0)).toBe("2026-11-28");
    expect(weekEndOf("2026-11-28", 0)).toBe("2026-11-28");
    expect(columnDays("2026-11-24", 0).thisWeek).toEqual({ from: "2026-11-26", to: "2026-11-28" });
    expect(columnOf("2026-11-29", WED, 0)).toBeNull();
    expect(columnOf("2026-11-29", WED)).toBe("thisWeek");
  });
});

describe("columnOf", () => {
  it.each([
    ["2026-11-24", "overdue"],
    ["2026-01-02", "overdue"],
    [WED, "today"],
    ["2026-11-26", "tomorrow"],
    ["2026-11-27", "thisWeek"],
    ["2026-11-29", "thisWeek"],
    ["2026-11-30", null],
    [null, null],
  ])("puts a task due %s in %s", (due, column) => {
    expect(columnOf(due, WED)).toBe(column);
  });

  it("on a Sunday, sends Monday to Tomorrow rather than to next week", () => {
    expect(columnOf("2026-11-30", "2026-11-29")).toBe("tomorrow");
    expect(columnOf("2026-12-01", "2026-11-29")).toBeNull();
  });
});

describe("bucketTasks", () => {
  const tasks = [
    task("late", "2026-11-24"),
    task("today", WED),
    task("tomorrow", "2026-11-26"),
    task("friday", "2026-11-27"),
    task("monday", "2026-11-30"),
    task("friday next", "2026-12-04"),
    task("december", "2026-12-18"),
    task("january", "2027-01-15"),
    task("february", "2027-02-22"),
    task("undated", null),
  ];

  it("fills the four columns", () => {
    const { columns } = bucketTasks(tasks, WED);
    expect(columns.overdue.map((t) => t.id)).toEqual(["late"]);
    expect(columns.today.map((t) => t.id)).toEqual(["today"]);
    expect(columns.tomorrow.map((t) => t.id)).toEqual(["tomorrow"]);
    expect(columns.thisWeek.map((t) => t.id)).toEqual(["friday"]);
  });

  it("groups Coming up: next week Monday to Sunday, then a month each, then the undated", () => {
    const { comingUp } = bucketTasks(tasks, WED);
    expect(comingUp.map((g) => g.key)).toEqual(["next-week", "2026-12", "2027-01", "2027-02", "no-date"]);
    const nextWeek = comingUp[0];
    expect(nextWeek.kind === "nextWeek" && [nextWeek.start, nextWeek.end]).toEqual(["2026-11-30", "2026-12-06"]);
    expect(nextWeek.tasks.map((t) => t.id)).toEqual(["monday", "friday next"]);
    expect(comingUp[1].tasks.map((t) => t.id)).toEqual(["december"]);
  });

  it("leaves nothing out and puts nothing twice", () => {
    const { columns, comingUp } = bucketTasks(tasks, WED);
    const all = [...Object.values(columns).flat(), ...comingUp.flatMap((g) => g.tasks)].map((t) => t.id).sort();
    expect(all).toEqual(tasks.map((t) => t.id).sort());
  });

  it("on a Sunday, next week starts after tomorrow's Monday", () => {
    const { columns, comingUp } = bucketTasks([task("mon", "2026-11-30"), task("tue", "2026-12-01")], "2026-11-29");
    expect(columns.tomorrow.map((t) => t.id)).toEqual(["mon"]);
    expect(comingUp[0].kind).toBe("nextWeek");
    expect(comingUp[0].tasks.map((t) => t.id)).toEqual(["tue"]);
  });
});

describe("isLate", () => {
  it("is an open task whose day has passed — never a waiting one, never today's", () => {
    expect(isLate(task("a", "2026-11-24"), WED)).toBe(true);
    expect(isLate(task("b", WED), WED)).toBe(false);
    expect(isLate(task("c", "2026-11-24", { status: "WAITING" }), WED)).toBe(false);
  });
});

describe("done tasks by month", () => {
  it("keeps the server's order, a group per month", () => {
    const done = [
      task("a", null, { status: "DONE", completedAt: "2026-11-23T10:00:00Z" }),
      task("b", null, { status: "DONE", completedAt: "2026-11-02T10:00:00Z" }),
      task("c", null, { status: "DONE", completedAt: "2026-10-30T10:00:00Z" }),
      task("d", null, { status: "DONE", completedAt: "2025-12-18T10:00:00Z" }),
    ];
    expect(byMonth(done, (task) => task.completedAt).map((g) => [g.month, g.rows.map((t) => t.id)])).toEqual([
      ["2026-11", ["a", "b"]],
      ["2026-10", ["c"]],
      ["2025-12", ["d"]],
    ]);
  });

  it("puts a task done around midnight in the reader's month", () => {
    const done = [new Date(2026, 11, 1, 0, 30), new Date(2026, 10, 30, 23, 30)].map((at, i) =>
      task(`t${i}`, null, { status: "DONE", completedAt: at.toISOString() }));
    expect(byMonth(done, (task) => task.completedAt).map((g) => g.month)).toEqual(["2026-12", "2026-11"]);
  });
});
