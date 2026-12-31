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

const previewAssign = jest.fn();
const applyAssign = jest.fn();
jest.mock("@/api/modules/assignments/services/hrisAssignmentsService", () => ({
  hrisApiAssignmentsService: { preview: (...a: unknown[]) => previewAssign(...a), apply: (...a: unknown[]) => applyAssign(...a) },
}));

import { ApiError } from "@/components/clients/exceptions";
import { roleChangeKind } from "./roleChange";
import { summaryInEnglish } from "../english";

const role = (id: string, name: string, over: Record<string, boolean> = {}) => ({
  id, name, systemOwner: false, isDefault: false, isAdmin: false, isManager: false, isTeamLead: false, archived: false, ...over,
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

  it("never gives Manager by hand", async () => {
    const preview = await roleChangeKind.preview({ personIds: ["bob"], give: ["manager", "admin"] });
    expect(preview.changes).toEqual([{ name: "Bob Lee", from: expect.anything(), to: "Admin" }]);
    const text = JSON.stringify(summaryInEnglish(preview));
    expect(text).toContain("Manager isn’t given or taken by hand");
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

  it("goes on past a person who is refused, and names them with the reason", async () => {
    changeRoles.mockImplementation(async (id: string) => {
      if (id === "ann") throw new ApiError("No", { status: 403, code: "R00020" });
    });
    const result = await roleChangeKind.apply({ personIds: ["ann", "bob"], give: ["payroll"] });
    expect(changeRoles.mock.calls.map(([id]) => id)).toEqual(["ann", "bob"]);
    expect(result).toEqual({ refused: [{ code: "R00020", names: ["Ann Lee"] }] });
  });

  it("fails whole when nobody was changed", async () => {
    changeRoles.mockRejectedValue(new ApiError("No", { status: 403, code: "R00020" }));
    await expect(roleChangeKind.apply({ personIds: ["ann", "bob"], give: ["payroll"] })).rejects.toThrow("No");
    changeRoles.mockReset();
  });

  it("gives no archived role on Apply, as the card said", async () => {
    await roleChangeKind.apply({ personIds: ["bob"], give: ["retired", "payroll"] });
    expect(changeRoles.mock.calls).toEqual([["bob", ["payroll"], []]]);
  });

  it("gives a role on a later day through the role's own assignment, and says the day on the card", async () => {
    previewAssign.mockResolvedValue({ toSkip: [] });
    applyAssign.mockResolvedValue({ summary: { total: 1, created: 1, skipped: 0, failed: 0 } });
    const args = { personIds: ["bob"], give: ["payroll", "manager"], from: "2999-02-01" };
    const preview = await roleChangeKind.preview(args);
    expect(JSON.stringify(preview.from)).toContain("2999-02-01");
    await roleChangeKind.apply(args);
    expect(applyAssign.mock.calls).toEqual([
      ["/roles", "payroll", { targetType: "USER", targetPayload: { userIds: ["bob"] }, effectiveFrom: "2999-02-01", effectiveTo: null }],
    ]);
    expect(changeRoles).not.toHaveBeenCalled();
  });

  it("lets only giving wait for a day, and is refused when nobody was given it", async () => {
    expect((await roleChangeKind.preview({ personIds: ["ann"], take: ["contractor"], from: "2999-02-01" })).blocked).toContain("Only giving");
    applyAssign.mockResolvedValue({ summary: { total: 1, created: 0, skipped: 1, failed: 0 } });
    await expect(roleChangeKind.apply({ personIds: ["bob"], give: ["payroll"], from: "2999-02-01" })).rejects.toThrow();
  });
});
