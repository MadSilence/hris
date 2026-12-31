const getRoles = jest.fn();
const getRolePermissions = jest.fn();
const getOwnAccess = jest.fn();
jest.mock("@/api/modules/roles/services/hrisRolesService/hrisApiRolesService", () => ({
  hrisApiRolesService: { getRoles: () => getRoles(), getRolePermissions: (id: string) => getRolePermissions(id) },
}));
jest.mock("@/api/modules/users/services/hrisUsersService", () => ({ hrisApiUsersService: { getOwnAccess: () => getOwnAccess() } }));

import { draftRole, roleDraftOf, type RoleDraft } from "./draftRole";

const role = (id: string, name: string, over: Record<string, unknown> = {}) => ({
  id, name, systemOwner: false, isDefault: false, isAdmin: false, isManager: false, isTeamLead: false, archived: false, ...over,
});

beforeEach(() => {
  getRoles.mockResolvedValue([
    role("all", "All employees", { isDefault: true }), role("admin", "Admin", { isAdmin: true }), role("owner", "System owner", { systemOwner: true }),
    role("high", "Finance chief", { locked: "BEYOND_YOURS" }),
  ]);
  getRolePermissions.mockImplementation(async (id: string) => ({
    permissions: id !== "admin" ? [] : [
      { resourceCode: "PEOPLE.SALARY", action: "VIEW", scopes: ["COMPANY"] },
      { resourceCode: "SETTINGS.IMPERSONATION", action: "MANAGE", scopes: ["COMPANY"] },
    ],
  }));
  getOwnAccess.mockResolvedValue({ systemOwner: true, admin: true, permissions: {}, fields: {} });
});

const drafted = async (args: Parameters<typeof draftRole.handler>[0]) => roleDraftOf(await draftRole.handler(args)) as RoleDraft;

describe("draft_role", () => {
  it("drafts a role that gives what was said and nothing else", async () => {
    const draft = await drafted({ name: "Accountants", gives: [{ thing: "salary", who: "company", level: "sees" }] });
    expect(draft).toMatchObject({
      name: "Accountants", copyOf: null,
      permissions: [{ resourceCode: "PEOPLE.SALARY", action: "VIEW", scopes: ["COMPANY"] }],
      gives: [{ thing: "salary", whose: "company", level: "sees" }],
    });
  });

  it("copies a role under its copy's name, leaving Admin's own behind as the server does", async () => {
    const draft = await drafted({ copyOf: "admin" });
    expect(draft.name).toBe("Admin (copy)");
    expect(draft.permissions.map((row) => row.resourceCode)).toEqual(["PEOPLE.SALARY"]);
  });

  it("refuses what cannot be made: a copy of the owner, one beyond the reader, a role by somebody who may not make roles", async () => {
    expect(await draftRole.handler({ copyOf: "owner" })).toHaveProperty("error");
    expect(await draftRole.handler({ copyOf: "high" })).toHaveProperty("error");
    getOwnAccess.mockResolvedValue({ systemOwner: false, admin: false, permissions: {}, fields: {} });
    expect(await draftRole.handler({ name: "Accountants" })).toMatchObject({ error: { code: "ACCESS_DENIED" } });
  });
});
