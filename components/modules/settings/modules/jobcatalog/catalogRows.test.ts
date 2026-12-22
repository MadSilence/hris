import type { Job, JobFamily } from "@/models/job";
import { archivedCount, familyRows, levelsInUse } from "./catalogRows";

const MID = { id: "l2", name: "Mid", sortOrder: 2 };
const SENIOR = { id: "l3", name: "Senior", sortOrder: 3 };

const job = (id: string, name: string, rest: Partial<Job> = {}): Job => ({
  id, name, code: null, description: null, archived: false, familyId: "f1", familyName: "Engineering",
  level: null, assignedUsersCount: 0, ...rest,
});
const family = (id: string, jobs: Job[], archived = false): JobFamily => ({
  id, name: id, description: null, archived, jobs, assignedUsersCount: 0,
});

describe("familyRows", () => {
  const engineering = family("Engineering", [
    job("b2", "Backend Engineer", { level: MID, assignedUsersCount: 6 }),
    job("b3", "backend engineer", { level: SENIOR, assignedUsersCount: 4 }),
    job("b0", "Backend Engineer", { assignedUsersCount: 1 }),
    job("q1", "QA Engineer", { archived: true }),
  ]);
  const design = family("Design", [], false);
  const closed = family("Closed", [job("c1", "Clerk", { archived: true })], true);
  const all = [engineering, design, closed];

  it("makes one row of a role's positions and counts everybody in it, with a level or without", () => {
    const [first, second] = familyRows(all, false);
    expect(first.roles).toHaveLength(1);
    expect(first.roles[0].people).toBe(11);
    expect([...first.roles[0].byLevel]).toEqual([["l2", 6], ["l3", 4]]);
    expect(second.roles).toEqual([]);
  });

  it("searches roles in every family and leaves out the families without one", () => {
    expect(familyRows(all, false, " back ").map((row) => row.family.id)).toEqual(["Engineering"]);
    expect(familyRows(all, false, "pilot")).toEqual([]);
  });

  it("shows only what is archived in the archived view", () => {
    const rows = familyRows(all, true);
    expect(rows.map((row) => [row.family.id, row.roles.map((role) => role.name)])).toEqual([
      ["Engineering", ["QA Engineer"]],
      ["Closed", ["Clerk"]],
    ]);
    expect(archivedCount(all)).toBe(2);
  });

  it("reads the levels off the positions, lowest first", () => {
    expect(levelsInUse(all)).toEqual([MID, SENIOR]);
  });
});
