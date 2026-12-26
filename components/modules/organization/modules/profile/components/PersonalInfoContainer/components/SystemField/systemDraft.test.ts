import type { User } from "@/models/user/User";
import { NONE_VALUE } from "@/models/select";
import { partialMock } from "@/test/types";

import { changedSystemFields, rebaseSystemDraft, systemDraftOf, systemFieldProblem, systemPatchOf } from "./systemDraft";

const EDIT_ALL: Record<string, "EDIT" | "VIEW"> = {
  "sys:first_name": "EDIT",
  "sys:last_name": "EDIT",
  "sys:email": "EDIT",
  "sys:manager": "EDIT",
  "sys:job": "EDIT",
  "sys:office": "EDIT",
  "sys:legal_entity": "EDIT",
};

const person = (over: Partial<User> = {}): User =>
  partialMock<User>({
    id: "u1",
    firstName: "Ada",
    lastName: "Lovelace",
    email: "ada@example.com",
    jobId: "job-1",
    office: { id: "office-1", name: "Berlin" },
    manager: { id: "m-1", name: "Charles" },
    fieldAccess: EDIT_ALL,
    ...over,
  } as Partial<User>);

describe("systemDraft", () => {
  it("sends a picked probation status under the end date's grant", () => {
    const user = person({ probationStatus: "IN_PROGRESS", fieldAccess: { "sys:probation_end": "EDIT" } });
    const failed = { ...systemDraftOf(user), probationStatus: "FAILED" };
    expect(systemPatchOf(user, failed)).toEqual({ probationStatus: "FAILED" });
    expect(systemPatchOf({ ...user, fieldAccess: { "sys:probation_end": "VIEW" } }, failed)).toEqual({});
  });

  it("reports nothing for an untouched draft", () => {
    const user = person();
    expect(changedSystemFields(user, systemDraftOf(user))).toEqual([]);
    expect(systemPatchOf(user, systemDraftOf(user))).toEqual({});
    expect(systemPatchOf(user, null)).toEqual({});
  });

  it("sends only what changed, with references as ids and a cleared one as null", () => {
    const user = person();
    const draft = { ...systemDraftOf(user), firstName: "Augusta", officeId: NONE_VALUE, jobId: "job-2" };

    expect(changedSystemFields(user, draft).sort()).toEqual(["sys:first_name", "sys:job", "sys:office"]);
    expect(systemPatchOf(user, draft)).toEqual({ firstName: "Augusta", officeId: null, jobId: "job-2" });
  });

  it("never sends a field the caller may not write — the server would refuse the whole save", () => {
    const user = person({ fieldAccess: { ...EDIT_ALL, "sys:email": "VIEW" } });
    const draft = { ...systemDraftOf(user), email: "new@example.com", lastName: "King" };

    expect(changedSystemFields(user, draft)).toEqual(["sys:last_name"]);
    expect(systemPatchOf(user, draft)).toEqual({ lastName: "King" });
  });

  it("sends gender as a code and not stated as empty; an emptied contract end as null", () => {
    const user = person({
      gender: "WOMAN",
      contractEnd: "2027-03-31",
      fieldAccess: { ...EDIT_ALL, "sys:gender": "EDIT", "sys:contract_end": "EDIT" },
    });
    expect(systemDraftOf(user).gender).toBe("WOMAN");
    const draft = { ...systemDraftOf(user), gender: NONE_VALUE, contractEnd: "" };
    expect(changedSystemFields(user, draft).sort()).toEqual(["sys:contract_end", "sys:gender"]);
    expect(systemPatchOf(user, draft)).toEqual({ gender: "", contractEnd: null });

    const viewer = person({ gender: "WOMAN", fieldAccess: { ...EDIT_ALL, "sys:gender": "VIEW" } });
    expect(systemPatchOf(viewer, { ...systemDraftOf(viewer), gender: "MAN" })).toEqual({});
  });

  it("sends the date of birth to an editor who holds it, and never to one who does not", () => {
    const user = person({ dateOfBirth: "1990-04-12" });
    expect(systemDraftOf(user).dateOfBirth).toBe("1990-04-12");
    const draft = { ...systemDraftOf(user), dateOfBirth: "1990-04-13" };
    expect(systemPatchOf(user, draft)).toEqual({});

    const hr = person({ dateOfBirth: "1990-04-12", fieldAccess: { ...EDIT_ALL, "sys:date_of_birth": "EDIT" } });
    expect(systemPatchOf(hr, draft)).toEqual({ dateOfBirth: "1990-04-13" });
  });

  it("sends the preferred name and pronouns, and an empty string to clear either", () => {
    const own = { ...EDIT_ALL, "sys:preferred_name": "EDIT", "sys:pronouns": "EDIT" } as const;
    const user = person({ preferredName: "Addie", pronouns: "SHE", fieldAccess: own });
    expect(systemDraftOf(user)).toMatchObject({ preferredName: "Addie", pronouns: "SHE" });
    expect(systemPatchOf(user, systemDraftOf(user))).toEqual({});

    const changed = { ...systemDraftOf(user), preferredName: " Ada ", pronouns: "THEY" };
    expect(systemPatchOf(user, changed)).toEqual({ preferredName: "Ada", pronouns: "THEY" });

    const cleared = { ...systemDraftOf(user), preferredName: "", pronouns: NONE_VALUE };
    expect(systemPatchOf(user, cleared)).toEqual({ preferredName: "", pronouns: "" });

    const unset = person({ fieldAccess: own });
    expect(systemDraftOf(unset)).toMatchObject({ preferredName: "", pronouns: NONE_VALUE });
    expect(systemPatchOf(person({ preferredName: "Addie" }), changed)).toEqual({});
  });

  it("sends a cleared manager as null", () => {
    const user = person();
    expect(systemPatchOf(user, { ...systemDraftOf(user), manager: null })).toEqual({ managerId: null });
  });

  it("sends every team, the department and the type; reordered teams are no change; every team may go", () => {
    const access = { "sys:department": "EDIT", "sys:team": "EDIT", "sys:employment_type": "EDIT" } as const;
    const user = person({
      department: { id: "d-1", name: "Product" },
      teams: [{ id: "t-1", name: "Design" }, { id: "t-2", name: "Web" }],
      employmentType: "FULL_TIME",
      fieldAccess: access,
    });
    const initial = systemDraftOf(user);
    expect(changedSystemFields(user, { ...initial, teamIds: ["t-2", "t-1"] })).toEqual([]);

    const draft = { ...initial, departmentId: "d-2", teamIds: ["t-1", "t-3"], employmentType: "PART_TIME" };
    expect(systemPatchOf(user, draft)).toEqual({ departmentId: "d-2", teamIds: ["t-1", "t-3"], employmentType: "PART_TIME" });

    const none = new Set<string>();
    expect(systemFieldProblem(user, { ...initial, teamIds: [] }, "sys:team", none)).toBeNull();
    expect(systemFieldProblem(user, { ...initial, teamIds: [] }, "sys:team", new Set(["sys:team"]))).toBe("cannotClear");
    expect(systemFieldProblem(user, { ...initial, departmentId: NONE_VALUE }, "sys:department", none)).toBe("cannotClear");
  });

  it("sends an emptied date as null, which the server reads as empty it", () => {
    const user = person({ probationEnd: "2026-03-01", dateOfBirth: "1990-05-04", fieldAccess: { "sys:probation_end": "EDIT", "sys:date_of_birth": "EDIT" } });
    expect(systemPatchOf(user, { ...systemDraftOf(user), probationEnd: "", dateOfBirth: "" })).toEqual({ probationEnd: null, dateOfBirth: null });
  });
});

describe("rebaseSystemDraft", () => {
  const before = partialMock<User>({ id: "u1", firstName: "Leo", jobId: "senior", hireDate: "2025-03-03", email: "leo@x.io" });
  const after = partialMock<User>({ ...before, jobId: "manager", hireDate: "2026-12-17", version: 2 });

  it("gives untouched fields the new record's values, so Save cannot put the old job back", () => {
    const draft = rebaseSystemDraft(before, after, systemDraftOf(before));

    expect(draft).toEqual(systemDraftOf(after));
  });

  it("keeps what was typed", () => {
    const draft = rebaseSystemDraft(before, after, { ...systemDraftOf(before), email: "new@x.io" });

    expect(draft.email).toBe("new@x.io");
    expect(draft.jobId).toBe("manager");
  });
});

describe("names and the email", () => {
  const person = partialMock<User>({
    id: "u1", firstName: "Ann", lastName: "Berg", email: "ann@acme.com",
    fieldAccess: { "sys:first_name": "EDIT", "sys:last_name": "EDIT", "sys:email": "EDIT" },
  });

  it("go without the spaces around them, which alone are no change", () => {
    const draft = systemDraftOf(person);
    expect(systemPatchOf(person, { ...draft, firstName: " Anna ", lastName: "Berg ", email: " anna@acme.com" }))
      .toEqual({ firstName: "Anna", email: "anna@acme.com" });
  });

  it("are not emptied with spaces", () => {
    expect(systemFieldProblem(person, { ...systemDraftOf(person), firstName: "  " }, "sys:first_name", new Set())).toBe("cannotClear");
  });
});
