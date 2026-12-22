const getRoles = jest.fn();
const getUserRoles = jest.fn();
const changeRoles = jest.fn();
const getUser = jest.fn();
jest.mock("@/api/modules/roles/services/hrisRolesService/hrisApiRolesService", () => ({
  hrisApiRolesService: { getRoles: (...a: unknown[]) => getRoles(...a) },
}));
jest.mock("@/api/modules/roles/services/hrisUserRolesService/hrisUserRolesService", () => ({
  hrisUserRolesService: {
    getUserRoles: (...a: unknown[]) => getUserRoles(...a),
    changeRoles: (...a: unknown[]) => changeRoles(...a),
  },
}));
jest.mock("@/api/modules/users/services/hrisUsersService", () => ({
  hrisApiUsersService: { getUser: (...a: unknown[]) => getUser(...a) },
}));

import { roleChangeKind } from "./roleChange";
import { summaryInEnglish } from "../english";

const role = (id: string, name: string, over: Record<string, boolean> = {}) => ({
  id, name, systemOwner: false, isDefault: false, isAdmin: false, isManager: false, archived: false, ...over,
});
const payroll = role("payroll", "Payroll");
const contractor = role("contractor", "Contractor");
const admin = role("admin", "Admin", { isAdmin: true });
const manager = role("manager", "Manager", { isManager: true });
const retired = role("retired", "Retired", { archived: true });

beforeEach(() => {
  jest.clearAllMocks();
  getRoles.mockResolvedValue([payroll, contractor, admin, manager, retired]);
  getUser.mockImplementation(async (id: string) => ({ id, firstName: id === "ann" ? "Ann" : "Bob", lastName: "Lee", email: `${id}@x.io` }));
  getUserRoles.mockImplementation(async (id: string) => (id === "ann" ? [contractor] : []));
});

describe("propose_role_change", () => {
  it("shows each person's roles before and after a swap", async () => {
    const preview = await roleChangeKind.preview({ personIds: ["ann"], give: ["payroll"], take: ["contractor"] });
    const words = summaryInEnglish(preview);
    expect(preview.changes).toEqual([{ name: "Ann Lee", from: "Contractor", to: "Payroll" }]);
    expect(JSON.stringify(words)).toContain("Change the roles of Ann Lee");
    expect(preview.blocked).toBeUndefined();
  });

  it("never gives Manager by hand, and says that Admin asks to confirm", async () => {
    const preview = await roleChangeKind.preview({ personIds: ["bob"], give: ["manager", "admin"] });
    expect(preview.changes).toEqual([{ name: "Bob Lee", from: expect.anything(), to: "Admin" }]);
    const text = JSON.stringify(summaryInEnglish(preview));
    expect(text).toContain("Manager is not given or taken by hand");
    expect(text).toContain("confirm it is you");
  });

  it("names a person whose roles the reader may not see as skipped", async () => {
    getUserRoles.mockImplementation(async (id: string) => {
      if (id === "bob") throw new Error("403");
      return [contractor];
    });
    const preview = await roleChangeKind.preview({ personIds: ["ann", "bob"], give: ["payroll"] });
    expect(preview.changes).toHaveLength(1);
    expect(JSON.stringify(summaryInEnglish(preview))).toContain("you may not change their roles");
  });

  it("applies each person's change as one step, leaving out what the structure gives", async () => {
    await roleChangeKind.apply({ personIds: ["ann"], give: ["payroll", "admin", "manager"], take: ["contractor"] });
    expect(changeRoles.mock.calls).toEqual([["ann", ["payroll", "admin"], ["contractor"]]]);
  });

  it("gives no archived role on Apply, as the card said", async () => {
    await roleChangeKind.apply({ personIds: ["bob"], give: ["retired", "payroll"] });
    expect(changeRoles.mock.calls).toEqual([["bob", ["payroll"], []]]);
  });
});
