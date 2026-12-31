const getRoles = jest.fn();
const getRolePermissions = jest.fn();
const updateRolePermissions = jest.fn();
const getOwnAccess = jest.fn();
const setCookie = jest.fn();
jest.mock("@/api/modules/roles/services/hrisRolesService/hrisApiRolesService", () => ({
  hrisApiRolesService: {
    getRoles: (...a: unknown[]) => getRoles(...a),
    getRolePermissions: (...a: unknown[]) => getRolePermissions(...a),
    updateRolePermissions: (...a: unknown[]) => updateRolePermissions(...a),
  },
}));
jest.mock("@/api/modules/users/services/hrisUsersService", () => ({ hrisApiUsersService: { getOwnAccess: () => getOwnAccess() } }));
jest.mock("next/headers", () => ({ cookies: async () => ({ set: setCookie }) }));

import { summaryInEnglish } from "../english";
import { roleAccessKind, type RoleAccessArgs } from "./roleAccess";

const role = (id: string, name: string, over: Record<string, unknown> = {}) => ({
  id, name, systemOwner: false, isDefault: false, isAdmin: false, isManager: false, isTeamLead: false, archived: false, userCount: 3, ...over,
});
const teamLead = role("lead", "Team lead", { isTeamLead: true });
const everyone = role("all", "All employees", { isDefault: true });

beforeEach(() => {
  jest.clearAllMocks();
  getRoles.mockResolvedValue([teamLead, everyone, role("mine", "Admin", { isAdmin: true, locked: "HELD_BY_YOU" })]);
  getOwnAccess.mockResolvedValue({ systemOwner: true, admin: true, permissions: {}, fields: {} });
  getRolePermissions.mockImplementation(async (id: string) => ({
    version: 7,
    permissions: id === "lead" ? [{ resourceCode: "PEOPLE.TIME_OFF", action: "VIEW", scopes: ["LED_TEAMS"] }] : [],
  }));
  updateRolePermissions.mockResolvedValue({ accessToken: "new-token" });
});

const args: RoleAccessArgs = { roleId: "lead", gives: [{ thing: "salary", who: "team", level: "sees" }] };

describe("propose_role_access", () => {
  it("shows the box before and after in the page's words: a team lead's team is the teams they lead", async () => {
    const said = JSON.stringify(summaryInEnglish(await roleAccessKind.preview(args)));
    expect(said).toContain("Change what Team lead can do");
    expect(said).toContain('{"name":"Salary","from":"No access","to":"Teams they lead · Sees"}');
    expect(said).toContain("3 people have this role");
  });

  it("saves the whole role with the box added, on the version it read, and renews the saver's token", async () => {
    await roleAccessKind.apply(args);
    const [id, saved] = updateRolePermissions.mock.calls[0];
    expect(id).toBe("lead");
    expect(saved.version).toBe(7);
    expect(saved.permissions).toHaveLength(2);
    expect(saved.permissions).toEqual(expect.arrayContaining([
      { resourceCode: "PEOPLE.TIME_OFF", action: "VIEW", scopes: ["LED_TEAMS"] },
      { resourceCode: "PEOPLE.SALARY", action: "VIEW", scopes: ["LED_TEAMS"] },
    ]));
    expect(setCookie).toHaveBeenCalledWith(expect.objectContaining({ value: "new-token" }));
  });

  it("refuses what the page would: a role of one's own, a level the thing has not, a box that is already so", async () => {
    expect((await roleAccessKind.preview({ roleId: "mine", gives: args.gives })).blocked).toContain("has this role themselves");
    expect((await roleAccessKind.preview({ roleId: "lead", gives: [{ thing: "salary", who: "team", level: "manages" }] })).blocked).toContain("these levels");
    expect((await roleAccessKind.preview({ roleId: "lead", gives: [{ thing: "news", who: "team", level: "writes" }] })).blocked).toContain("company");
    expect((await roleAccessKind.preview({ roleId: "lead", gives: [{ thing: "timeOff", who: "team", level: "sees" }] })).blocked).toContain("Nothing would change");
  });

  it("refuses somebody who may not change roles", async () => {
    getOwnAccess.mockResolvedValue({ systemOwner: false, admin: false, permissions: {}, fields: {} });
    expect((await roleAccessKind.preview(args)).blocked).toContain("may not change");
  });
});
