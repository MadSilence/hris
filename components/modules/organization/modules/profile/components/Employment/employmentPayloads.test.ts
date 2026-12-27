import { partialMock } from "@/test/types";
import type { User } from "@/models/user/User";
import type { PlannedEmployment } from "@/models/user/Employment";
import type { LeaverDecisionsDTO } from "@/api/modules/users/clients/hrisApiUsersClient";
import {
  initialEmploymentValues,
  jobOptionsOf,
  toEmploymentPayload,
  toRehirePayload,
} from "./EmploymentWindow/employmentForm";
import { DEFAULT_HANDOVER, handoverItemsOf, toReassignment } from "./HandoverRow/handover";
import { changedEndFields, EMPTY_END, endValuesOf, rebaseEnd, toTerminatePayload } from "./EndEmploymentWindow/endEmployment";

const person = partialMock<User>({
  id: "u1",
  jobId: "job-1",
  department: { id: "dep-1", name: "Sales" },
  teams: [{ id: "team-1", name: "North" }, { id: "team-2", name: "South" }],
  office: { id: "off-1", name: "Berlin" },
  legalEntity: { id: "le-1", name: "Noddo GmbH" },
  manager: { id: "m1", name: "Kate Moss", avatarUrl: null },
  employmentType: "FULL_TIME",
  probationEnd: "2024-01-01",
});

describe("the employment window", () => {
  it("opens a new employment with what the person holds now and no dates", () => {
    const values = initialEmploymentValues(person);
    expect(values).toEqual({
      startDate: "",
      reason: null,
      jobId: "job-1",
      departmentId: "dep-1",
      teamIds: ["team-1", "team-2"],
      officeId: "off-1",
      legalEntityId: "le-1",
      manager: { id: "m1", firstName: "Kate Moss", avatarUrl: null },
      employmentType: "FULL_TIME",
      probationEnd: "",
      contractEnd: "",
      earlierService: "NONE",
      earlierYears: null,
    });
  });

  it("sends every team, the manager by id, and empty dates as null", () => {
    const values = { ...initialEmploymentValues(person), startDate: "2027-01-01", reason: "PROMOTION" as const };
    expect(toEmploymentPayload(values)).toEqual({
      startDate: "2027-01-01",
      reason: "PROMOTION",
      jobId: "job-1",
      departmentId: "dep-1",
      teamIds: ["team-1", "team-2"],
      officeId: "off-1",
      legalEntityId: "le-1",
      managerId: "m1",
      employmentType: "FULL_TIME",
      probationEnd: null,
      contractEnd: null,
    });
  });

  it("re-hires without a reason and with the teams as a list", () => {
    const payload = toRehirePayload({ ...initialEmploymentValues(person), startDate: "2027-02-01", contractEnd: "2028-01-31" }, 0);
    expect(payload).not.toHaveProperty("reason");
    expect(payload).toMatchObject({ startDate: "2027-02-01", teamIds: ["team-1", "team-2"], contractEnd: "2028-01-31" });
  });

  it("opens a planned employment as it was saved", () => {
    const planned = partialMock<PlannedEmployment>({
      id: "p1",
      startDate: "2027-01-01",
      reason: "MOVE_TEAM",
      job: { id: "job-2", name: "Lead" },
      department: { id: "dep-2", name: "Ops" },
      teams: [{ id: "team-3", name: "East" }],
      office: null,
      legalEntity: null,
      manager: { id: "m2", name: "Ann" },
      employmentType: "PART_TIME",
      probationEnd: null,
      contractEnd: "2027-12-31",
    });
    expect(toEmploymentPayload(initialEmploymentValues(person, planned))).toEqual({
      startDate: "2027-01-01",
      reason: "MOVE_TEAM",
      jobId: "job-2",
      departmentId: "dep-2",
      teamIds: ["team-3"],
      officeId: null,
      legalEntityId: null,
      managerId: "m2",
      employmentType: "PART_TIME",
      probationEnd: null,
      contractEnd: "2027-12-31",
    });
  });

  it("lists the jobs by name, archived ones only when held", () => {
    const options = jobOptionsOf(
      [
        { id: "b", name: "Engineer", familyName: null, archived: false },
        { id: "c", name: "Analyst", familyName: null, archived: true },
        { id: "d", name: "Designer", familyName: null, archived: true },
      ],
      "c",
    );
    expect(options.map((o) => o.label)).toEqual(["Analyst", "Engineer"]);
  });
});

describe("the handover", () => {
  it("sends everything to the line manager unless told otherwise", () => {
    expect(toReassignment(DEFAULT_HANDOVER)).toEqual({
      requestsTo: null,
      tasksTo: null,
      policiesTo: null,
      processesTo: null,
      unitsTo: null,
      keepRequests: false,
      keepTasks: false,
      keepPolicies: false,
      keepProcesses: false,
      keepUnits: false,
    });
  });

  it("sends a picked person by id and Keep as a flag", () => {
    expect(
      toReassignment({
        ...DEFAULT_HANDOVER,
        tasks: { kind: "person", person: { id: "p9", firstName: "Bo", avatarUrl: null } },
        policies: { kind: "keep" },
      }),
    ).toMatchObject({ tasksTo: "p9", keepTasks: false, policiesTo: null, keepPolicies: true, requestsTo: null });
  });

  it("counts requests by whose they are and leaves out what is empty", () => {
    const decisions = partialMock<LeaverDecisionsDTO>({
      requests: [
        { requestId: "r1", requester: { id: "a", name: "A" }, startDate: "", endDate: "", status: "", },
        { requestId: "r2", requester: { id: "a", name: "A" }, startDate: "", endDate: "", status: "", },
        { requestId: "r3", requester: { id: "b", name: "B" }, startDate: "", endDate: "", status: "", },
      ] as LeaverDecisionsDTO["requests"],
      tasks: [],
      policies: [],
      processes: [],
    });
    expect(handoverItemsOf(decisions)).toEqual([{ kind: "requests", people: 2 }]);
    expect(handoverItemsOf(null)).toEqual([]);
  });

  it("names the departments and teams the leaver leads, first of all", () => {
    const decisions = partialMock<LeaverDecisionsDTO>({
      units: [{ id: "d1", name: "Sales" }, { id: "t1", name: "North" }] as LeaverDecisionsDTO["units"],
      requests: [],
      tasks: [{}] as LeaverDecisionsDTO["tasks"],
      policies: [],
      processes: [],
    });
    expect(handoverItemsOf(decisions)).toEqual([{ kind: "units", names: ["Sales", "North"] }, { kind: "tasks", count: 1 }]);
    expect(toReassignment({ ...DEFAULT_HANDOVER, units: { kind: "keep" } })).toMatchObject({ unitsTo: null, keepUnits: true });
  });
});

describe("the ending", () => {
  it("needs only the last day; the rest goes as null", () => {
    expect(toTerminatePayload({ ...EMPTY_END, lastDay: "2026-12-31" }, DEFAULT_HANDOVER)).toEqual({
      lastWorkingDay: "2026-12-31",
      noticeGivenOn: null,
      type: null,
      canBeRehired: null,
      reason: null,
      reassign: toReassignment(DEFAULT_HANDOVER),
    });
  });

  it("sends what was typed, the reason trimmed", () => {
    expect(
      toTerminatePayload({ lastDay: "2026-12-31", noticeGivenOn: "2026-11-30", type: "VOLUNTARY", canBeRehired: false, reason: "  Moving  " }),
    ).toEqual({
      lastWorkingDay: "2026-12-31",
      noticeGivenOn: "2026-11-30",
      type: "VOLUNTARY",
      canBeRehired: false,
      reason: "Moving",
      reassign: null,
    });
  });

  it("reads the ending on record and counts what changed", () => {
    const record = endValuesOf(partialMock<User>({
      terminationDate: "2026-12-31",
      noticeGivenOn: null,
      terminationReason: "INVOLUNTARY",
      rehireEligible: true,
      terminationNote: null,
    }));
    expect(record).toEqual({ lastDay: "2026-12-31", noticeGivenOn: "", type: "INVOLUNTARY", canBeRehired: true, reason: "" });
    expect(changedEndFields(record, { ...record, reason: "  " })).toEqual([]);
    expect(changedEndFields(record, { ...record, lastDay: "2027-01-15", canBeRehired: false })).toEqual(["lastDay", "canBeRehired"]);
  });

  it("keeps what was typed and follows the record elsewhere when the ending moves under an open Edit", () => {
    const before = { ...EMPTY_END, lastDay: "2026-12-31", reason: "Moving" };
    const after = { ...before, lastDay: "2027-01-15" };
    expect(rebaseEnd(before, after, { ...before, type: "VOLUNTARY" })).toEqual({ ...after, type: "VOLUNTARY" });
  });
});
