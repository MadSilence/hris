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

import { whoMayAccess } from "./whoMayAccess";
import { explainPersonAccess } from "./explainPersonAccess";

const role = (id: string, name: string, over: Record<string, unknown> = {}) => ({
  id, name, systemOwner: false, isDefault: false, isAdmin: false, isManager: false, archived: false, userCount: 3, ...over,
});
const hr = role("hr", "HR");
const everybody = role("default", "Default User", { isDefault: true, userCount: 40 });
const owner = role("owner", "System Owner", { systemOwner: true });

beforeEach(() => {
  jest.clearAllMocks();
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
      { id: "hr", name: "HR", holders: 3, everybody: undefined, grants: [{ action: "MANAGE", over: ["their department"] }] },
    ]);
    expect(answer.systemOwner).toContain("everything");
    expect(getRolePermissions).not.toHaveBeenCalledWith("owner");
  });

  it("reads a field's view, edit and manage", async () => {
    const answer = (await whoMayAccess.handler({ field: "sys:salary", action: "VIEW" })) as { roles: { name: string }[] };
    expect(answer.roles.map((r) => r.name)).toEqual(["HR", "Default User"]);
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
    expect(answer.by).toEqual([{ role: "Default User", grants: [{ action: "VIEW", over: ["their own record"] }] }]);
  });

  it("answers the owner at once", async () => {
    getUserRoles.mockResolvedValue([owner]);
    expect(await explainPersonAccess.handler({ personId: "p1", area: "PEOPLE.TIME_OFF" })).toMatchObject({ systemOwner: true, granted: true });
  });
});
