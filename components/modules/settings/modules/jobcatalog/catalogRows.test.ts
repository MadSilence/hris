import type { Job, JobFamily } from "@/models/job";
import { archivedInCatalog, familyRows, levelsInUse } from "./catalogRows";

const MID = { id: "l2", name: "Mid", sortOrder: 2 };
const SENIOR = { id: "l3", name: "Senior", sortOrder: 3 };

const job = (id: string, name: string, rest: Partial<Job> = {}): Job => ({
  id, name, archived: false, familyId: "f1", familyName: "Engineering",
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
    const [first, second] = familyRows(all);
    expect(first.roles).toHaveLength(1);
    expect(first.roles[0].people).toBe(11);
    expect([...first.roles[0].byLevel]).toEqual([["l2", 6], ["l3", 4]]);
    expect(second.roles).toEqual([]);
  });

  it("searches roles in every family and leaves out the families without one", () => {
    expect(familyRows(all, " back ").map((row) => row.family.id)).toEqual(["Engineering"]);
    expect(familyRows(all, "pilot")).toEqual([]);
  });

  it("lists a family archived whole once, and a job archived on its own with whoever took its last position", () => {
    const gone = (id: string, archivedAt: string, archivedByName: string | null) =>
      job(id, "QA Engineer", { archived: true, archivedAt, archivedByName });
    const live = family("Engineering", [gone("q1", "2026-11-03T10:00:00", "Lena Novak"), gone("q2", "2026-12-01T10:00:00", "Ann Lee")]);
    expect(archivedInCatalog([live, closed]).map(({ role, family: of, roles, archivedByName }) => [role?.name, of.name, roles, archivedByName])).toEqual([
      ["QA Engineer", "Engineering", 1, "Ann Lee"],
      [undefined, "Closed", 1, undefined],
    ]);
    expect(archivedInCatalog([design])).toEqual([]);
  });

  it("reads the levels off the positions, lowest first", () => {
    expect(levelsInUse(all)).toEqual([MID, SENIOR]);
  });
});
