const getJobFamilies = jest.fn();
const createJobFamily = jest.fn();
const getLadder = jest.fn();
const saveLadder = jest.fn();
const createRole = jest.fn();
const openLevel = jest.fn();
const assign = jest.fn();
const getUser = jest.fn();
const getOwnAccess = jest.fn();
jest.mock("@/api/modules/jobfamily/services/jobFamilyService", () => ({
  jobFamilyService: { getJobFamilies: () => getJobFamilies(), createJobFamily: (...a: unknown[]) => createJobFamily(...a) },
}));
jest.mock("@/api/modules/jobLevels/services", () => ({
  jobLevelsService: { getLadder: () => getLadder(), saveLadder: (...a: unknown[]) => saveLadder(...a) },
}));
jest.mock("@/api/modules/jobRoles/jobRolesService", () => ({
  jobRolesService: { createRole: (...a: unknown[]) => createRole(...a), openLevel: (...a: unknown[]) => openLevel(...a) },
}));
jest.mock("@/api/modules/assignments/services/hrisAssignmentsService", () => ({
  hrisApiAssignmentsService: { apply: (...a: unknown[]) => assign(...a) },
}));
jest.mock("@/api/modules/users/services/hrisUsersService", () => ({
  hrisApiUsersService: { getUser: (...a: unknown[]) => getUser(...a), getOwnAccess: () => getOwnAccess() },
}));

import { ApiError } from "@/components/clients/exceptions";
import { summaryInEnglish } from "../english";
import { jobsKind } from "./jobs";

const junior = { id: "l1", name: "Junior" };
const senior = { id: "l2", name: "Senior" };
const position = (id: string, name: string, level: { id: string; name: string } | null, archived = false) => ({ id, name, level, archived });
const role = (id: string, positions: { id: string; levelName: string | null }[]) => ({
  id, positions: positions.map((p) => ({ ...p, archived: false })),
});
const may = (...resources: string[]) => ({
  systemOwner: false,
  permissions: Object.fromEntries(resources.map((r) => [r, { EDIT: ["COMPANY"] }])),
});

beforeEach(() => {
  jest.resetAllMocks();
  getJobFamilies.mockResolvedValue([
    { id: "eng", name: "Engineering", archived: false, jobs: [position("p1", "Engineer", junior), position("p9", "Tester", null, true)] },
    { id: "old", name: "Print", archived: true, jobs: [] },
  ]);
  getLadder.mockResolvedValue({ levels: [junior, senior], unused: false, version: "v" });
  getOwnAccess.mockResolvedValue(may("JOBS.FAMILY", "JOBS.TITLE", "JOBS.LEVEL"));
  getUser.mockImplementation(async (id: string) => ({
    id, firstName: id === "ann" ? "Ann" : "Bob", lastName: "Lee", email: `${id}@x.io`, avatarUrl: null,
    ...(id === "ann" ? { jobId: "p1", jobName: "Engineer", level: junior } : {}),
  }));
  createJobFamily.mockResolvedValue({ id: "data" });
  assign.mockImplementation(async (_path: string, _id: string, body: { targetPayload: { userIds: string[] } }) => ({
    created: body.targetPayload.userIds.map((userId) => ({ userId })), skipped: [], failed: [],
  }));
});

const analyst = { name: "Analyst", family: "Data", levels: ["Junior", "Senior"], people: [{ personId: "bob", level: "senior" }] };

describe("propose_jobs, the card", () => {
  it("shows a new family, a new job with its levels, and who gets it", async () => {
    const summary = summaryInEnglish(await jobsKind.preview({ jobs: [analyst] }));
    expect(summary.title).toBe("Set up the job Analyst for 1 person");
    expect(summary.changes).toEqual([
      { name: "Data", from: "", to: "New job family" },
      { name: "Analyst", from: "", to: "New job in Data: Junior, Senior" },
      { name: "Bob Lee", from: "", to: "Analyst, senior" },
    ]);
  });

  it("adds only the levels an existing job lacks, and skips a person who holds it already", async () => {
    const preview = await jobsKind.preview({
      jobs: [{ name: "engineer", family: "engineering", levels: ["Junior", "Senior"], people: [{ personId: "ann", level: "Junior" }] }],
    });
    const summary = summaryInEnglish(preview);
    expect(summary.changes).toEqual([{ name: "Engineer", from: "", to: "Adds levels: Senior" }]);
    expect(summary.warnings).toEqual(["Ann Lee is skipped: already has it."]);
  });

  it("titles families alone and people alone by what they are", async () => {
    expect(summaryInEnglish(await jobsKind.preview({ families: ["Data", "Design"] })).title).toBe("Add 2 job families");
    const people = await jobsKind.preview({ jobs: [{ name: "Engineer", family: "Engineering", people: [{ personId: "bob", level: "Junior" }] }] });
    expect(summaryInEnglish(people).title).toBe("Give Bob Lee a job");
  });

  it.each([
    ["an unknown level", { jobs: [{ ...analyst, levels: ["Guru"], people: [] }] }, /Not levels of this company: Guru.*Junior, Senior/],
    ["an archived family", { jobs: [{ name: "Printer", family: "Print" }] }, /"Print" is archived/],
    ["an archived job", { jobs: [{ name: "Tester", family: "Engineering" }] }, /"Tester" is archived/],
    ["a person without a level", { jobs: [{ ...analyst, people: [{ personId: "bob" }] }] }, /at which level/],
    ["one person twice", { jobs: [analyst, { ...analyst, name: "Scientist" }] }, /two jobs/],
    ["one job twice", { jobs: [{ ...analyst, people: [] }, { ...analyst, name: "analyst" }] }, /named twice/],
    ["nothing to do", { jobs: [{ name: "Engineer", family: "Engineering", levels: ["Junior"] }] }, /already has all of this/],
  ])("refuses %s", async (_what, args, why) => {
    expect((await jobsKind.preview(args)).blocked).toMatch(why);
  });

  it("refuses what the reader has no right to before anything is written", async () => {
    getOwnAccess.mockResolvedValue(may("JOBS.TITLE"));
    expect((await jobsKind.preview({ jobs: [analyst] })).blocked).toBe("You may not add job families.");
    getOwnAccess.mockResolvedValue(may("JOBS.FAMILY"));
    expect((await jobsKind.preview({ jobs: [analyst] })).blocked).toBe("You may not change jobs or give them to people.");
  });

  it("changes its fingerprint when the job was made meanwhile", async () => {
    const before = await jobsKind.preview({ jobs: [{ ...analyst, family: "Engineering" }] });
    getJobFamilies.mockResolvedValue([{ id: "eng", name: "Engineering", archived: false, jobs: [position("p2", "Analyst", junior)] }]);
    const after = await jobsKind.preview({ jobs: [{ ...analyst, family: "Engineering" }] });
    expect(after.fingerprint).not.toBe(before.fingerprint);
  });
});

describe("propose_jobs, Apply", () => {
  beforeEach(() => {
    createRole.mockResolvedValue(role("j1", [{ id: "j1", levelName: null }]));
    openLevel
      .mockResolvedValueOnce(role("j1", [{ id: "j1", levelName: "Junior" }]))
      .mockResolvedValueOnce(role("j1", [{ id: "j1", levelName: "Junior" }, { id: "j2", levelName: "Senior" }]));
  });

  it("makes the family, the job and its levels, and gives the position at the level", async () => {
    expect(await jobsKind.apply({ jobs: [analyst], effectiveFrom: "2027-01-01" })).toBeNull();
    expect(createJobFamily).toHaveBeenCalledWith({ name: "Data" });
    expect(createRole).toHaveBeenCalledWith({ familyId: "data", name: "Analyst" });
    expect(openLevel.mock.calls).toEqual([["j1", "l1"], ["j1", "l2"]]);
    expect(assign).toHaveBeenCalledWith("/jobs", "j2", { targetType: "USER", targetPayload: { userIds: ["bob"] }, effectiveFrom: "2027-01-01" });
  });

  it("writes the ladder of a company that has none, in the order given", async () => {
    getLadder.mockResolvedValue({ levels: [], unused: false, version: "v" });
    saveLadder.mockResolvedValue({ levels: [junior, senior], unused: false, version: "w" });
    await jobsKind.apply({ jobs: [analyst] });
    expect(saveLadder).toHaveBeenCalledWith({ levels: [{ name: "Junior" }, { name: "Senior" }], removed: [] });
    expect(openLevel).toHaveBeenCalledTimes(2);
  });

  it("goes on past a person who is refused and names them", async () => {
    assign.mockResolvedValue({ created: [], skipped: [{ userId: "bob", firstName: "Bob", lastName: "Lee", email: "b", reason: "OUT_OF_SCOPE" }], failed: [] });
    expect(await jobsKind.apply({ jobs: [analyst] })).toEqual({ refused: [{ code: "E00403", names: ["Bob Lee"] }] });
  });

  it("fails whole when nothing was made", async () => {
    createJobFamily.mockRejectedValue(new ApiError("No", { status: 403, code: "E00403" }));
    await expect(jobsKind.apply({ jobs: [analyst] })).rejects.toThrow("No");
    expect(createRole).not.toHaveBeenCalled();
  });
});
