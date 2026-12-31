const getRoles = jest.fn();
const getRolePermissions = jest.fn();
const getRoleFieldAccess = jest.fn();
const getUserRoles = jest.fn();
jest.mock("@/api/modules/roles/services/hrisRolesService/hrisApiRolesService", () => ({
  hrisApiRolesService: {
    getRoles: (...a: unknown[]) => getRoles(...a),
    getRolePermissions: (...a: unknown[]) => getRolePermissions(...a),
    getRoleFieldAccess: (...a: unknown[]) => getRoleFieldAccess(...a),
  },
}));
jest.mock("@/api/modules/roles/services/hrisUserRolesService/hrisUserRolesService", () => ({
  hrisUserRolesService: { getUserRoles: (...a: unknown[]) => getUserRoles(...a) },
}));
const getOwnAccess = jest.fn();
jest.mock("@/api/modules/users/services/hrisUsersService", () => ({
  hrisApiUsersService: {
    getOwnAccess: () => getOwnAccess(),
    getFields: async () => [{ id: "sys:salary", label: "Salary" }, { id: "sys:email", label: "Email" }],
  },
}));
jest.mock("@/api/clients/hrisApiClient/callerId", () => ({ callerId: async () => "me" }));

import { whoMayAccess } from "./whoMayAccess";
import { explainPersonAccess } from "./explainPersonAccess";

const role = (id: string, name: string, over: Record<string, unknown> = {}) => ({
  id, name, systemOwner: false, isDefault: false, isAdmin: false, isManager: false, isTeamLead: false, archived: false, userCount: 3, ...over,
});
const hr = role("hr", "HR");
const everybody = role("default", "All employees", { isDefault: true, userCount: 40 });
const owner = role("owner", "System owner", { systemOwner: true });

beforeEach(() => {
  jest.clearAllMocks();
  getOwnAccess.mockResolvedValue({ systemOwner: false, admin: true, permissions: {}, fields: {} });
  getRoles.mockResolvedValue([hr, everybody, owner]);
  getRolePermissions.mockImplementation(async (id: string) => ({
    permissions: id === "hr" ? [{ resourceCode: "PEOPLE.TIME_OFF", action: "MANAGE", scopes: ["MY_DEPARTMENT"] }] : [],
  }));
  getRoleFieldAccess.mockImplementation(async (id: string) => ({
    fields: [{ fieldId: "sys:salary", viewScopes: id === "hr" ? ["COMPANY"] : ["SELF"], editScopes: [], manageScopes: [] }],
  }));
});

describe("who_may_access", () => {
  it("names the roles that grant an area, over whom in words, and leaves the owner to one sentence", async () => {
    const answer = (await whoMayAccess.handler({ area: "PEOPLE.TIME_OFF" })) as { roles: unknown[]; systemOwner: string };
    expect(answer.roles).toEqual([
      { id: "hr", name: "HR", people: 3, everybody: undefined, grants: [{ level: "Manages", over: ["their department"] }] },
    ]);
    expect(answer.systemOwner).toContain("everything");
    expect(getRolePermissions).not.toHaveBeenCalledWith("owner");
  });

  it("reads a field's view, edit and manage", async () => {
    const answer = (await whoMayAccess.handler({ field: "sys:salary", action: "VIEW" })) as { roles: { name: string }[] };
    expect(answer.roles.map((r) => r.name)).toEqual(["HR", "All employees"]);
  });

  it("says everyone sees their own pay, and calls things by the page's names", async () => {
    const answer = (await whoMayAccess.handler({ area: "PEOPLE.SALARY" })) as { subject: string; everyone: string };
    expect(answer.subject).toBe("Salary");
    expect(answer.everyone).toContain("their own pay");
    expect(JSON.stringify(answer)).not.toMatch(/PEOPLE\.|VIEW|EDIT|MANAGE/);
  });

  it("asks for one subject", async () => {
    expect(await whoMayAccess.handler({ area: "PEOPLE.TIME_OFF", field: "sys:salary" })).toHaveProperty("error");
  });
});

describe("explain_person_access", () => {
  it("says no role of theirs grants it, and which roles would", async () => {
    getUserRoles.mockResolvedValue([everybody]);
    const answer = (await explainPersonAccess.handler({ personId: "p1", area: "PEOPLE.TIME_OFF" })) as {
      granted: boolean;
      wouldGrantIt: { name: string }[];
    };
    expect(answer.granted).toBe(false);
    expect(answer.wouldGrantIt.map((r) => r.name)).toEqual(["HR"]);
  });

  it("names the role that grants it and over whom", async () => {
    getUserRoles.mockResolvedValue([everybody]);
    const answer = (await explainPersonAccess.handler({ personId: "p1", field: "sys:salary" })) as { by: unknown[] };
    expect(answer.by).toEqual([{ role: "All employees", grants: [{ level: "Sees", over: ["their own record"] }] }]);
  });

  it("counts an archived role as giving nothing", async () => {
    getUserRoles.mockResolvedValue([everybody, { ...hr, archived: true }]);
    expect(await explainPersonAccess.handler({ personId: "p1", area: "PEOPLE.TIME_OFF" })).toMatchObject({
      granted: false, roles: ["All employees"], archivedRolesGivingNothing: ["HR"],
    });
  });

  it("tells anybody about themselves alone, naming no role and no holder", async () => {
    getOwnAccess.mockResolvedValue({
      systemOwner: false, admin: false,
      permissions: { "PEOPLE.TIME_OFF": { VIEW: ["SELF"] } }, fields: { "sys:email": "VIEW" },
    });
    expect(await explainPersonAccess.handler({ area: "PEOPLE.TIME_OFF" })).toMatchObject({
      granted: true, may: [{ level: "Sees", over: ["their own record"] }],
    });
    expect(await explainPersonAccess.handler({ personId: "me", area: "PEOPLE.TIME_OFF", action: "MANAGE" })).toMatchObject({ granted: false });
    expect(await explainPersonAccess.handler({ field: "sys:email", action: "EDIT" })).toMatchObject({ granted: false });
    const hidden = await explainPersonAccess.handler({ field: "sys:salary" });
    expect(hidden).toMatchObject({ granted: false });
    expect(JSON.stringify(hidden)).not.toContain("HR");
    expect(getUserRoles).not.toHaveBeenCalled();
    expect(getRoles).not.toHaveBeenCalled();
  });

  it("refuses to explain somebody else to anybody but an owner or an Admin", async () => {
    getOwnAccess.mockResolvedValue({ systemOwner: false, admin: false, permissions: { "ROLES.ROLE": { VIEW: ["COMPANY"] } }, fields: {} });
    expect(await explainPersonAccess.handler({ personId: "p1", area: "PEOPLE.TIME_OFF" })).toMatchObject({ error: { code: "ACCESS_DENIED" } });
    expect(getUserRoles).not.toHaveBeenCalled();
  });

  it("answers the owner at once", async () => {
    getUserRoles.mockResolvedValue([owner]);
    expect(await explainPersonAccess.handler({ personId: "p1", area: "PEOPLE.TIME_OFF" })).toMatchObject({ systemOwner: true, granted: true });
  });
});
