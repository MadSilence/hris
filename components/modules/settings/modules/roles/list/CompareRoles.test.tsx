import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { RolePermissionDTO } from "@/api/modules/roles/dto/RolePermissionsDTO";
import type { Role } from "@/models/role/Role";
import { partialMock } from "@/test/types";
import { CompareRoles } from "./CompareRoles";

const mockSave = jest.fn();
let mockAddress = "";
jest.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(mockAddress) }));
jest.mock("@/components/auth/useAccess", () => ({ useAccess: () => ({ access: {} }), useCanAccess: () => true }));
jest.mock("@/components/hooks/useUnsavedChangesGuard", () => ({
  useUnsavedChangesGuard: () => ({ pendingHref: null, stay: jest.fn(), leave: jest.fn() }),
}));
const mockData: Record<string, { permissions: RolePermissionDTO[]; version: number }> = {};
jest.mock("../hooks/useRolePermissions", () => ({
  useRolePermissions: (id: string) => ({ data: mockData[id], save: (body: unknown) => mockSave(id, body), saving: false }),
}));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn() }));

const role = (part: Partial<Role>): Role => partialMock<Role>({
  systemOwner: false, isDefault: false, isAdmin: false, isManager: false, isTeamLead: false, archived: false, userCount: 2, givable: true, locked: null, ...part,
});
const right = (resourceCode: string, action: string, scope: string) => partialMock<RolePermissionDTO>({
  resourceCode: resourceCode as RolePermissionDTO["resourceCode"], action: action as RolePermissionDTO["action"],
  scopes: [scope] as RolePermissionDTO["scopes"],
});
const roles = [
  role({ id: "own", name: "System owner", systemOwner: true, locked: "SYSTEM_OWNER" }),
  role({ id: "hr", name: "HR" }),
  role({ id: "fin", name: "Finance" }),
  role({ id: "all", name: "All employees", isDefault: true }),
  role({ id: "it", name: "IT" }),
];

beforeEach(() => {
  mockAddress = "roles=hr,fin,all,own";
  mockSave.mockReset().mockResolvedValue(undefined);
  const put = (id: string, ...permissions: RolePermissionDTO[]) => { mockData[id] = { permissions, version: 1 }; };
  put("own");
  put("hr", right("PEOPLE.NOTES", "VIEW", "DIRECT_REPORTS"));
  put("fin", right("PEOPLE.NOTES", "VIEW", "COMPANY"));
  put("it");
  put("all", right("ORG.TEAM", "VIEW", "COMPANY"));
});

it("says the widest reach of each role, and everything for the owner", () => {
  render(<CompareRoles roles={roles} />);
  expect(screen.getAllByRole("columnheader")).toHaveLength(5);
  expect(screen.getByRole("button", { name: "Finance, Notes: Whole company · Sees" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "HR, Notes: Direct reports · Sees" })).toBeInTheDocument();
  expect(screen.getByRole("img", { name: "System owner, Notes: Everything" })).toBeInTheDocument();
});

it("reads an empty box as no access when the role mutes notifications", () => {
  mockData.all = { permissions: [...mockData.all.permissions, right("NOTIFICATION.APPROVALS", "MANAGE", "COMPANY")], version: 1 };
  render(<CompareRoles roles={roles} />);
  expect(screen.getByRole("button", { name: "All employees, Notes: No access" })).toBeInTheDocument();
});

it("hides what the roles share", () => {
  render(<CompareRoles roles={roles} />);
  fireEvent.click(screen.getByRole("button", { name: "Take System owner out" }));
  fireEvent.click(screen.getByRole("radio", { name: "Only differences" }));
  expect(screen.getByText("Notes")).toBeInTheDocument();
  expect(screen.queryByText("Teams")).not.toBeInTheDocument();
});

// The whole table is drawn again after each step, slow on a busy machine.
it("changes a role in place and saves it through the review", async () => {
  render(<CompareRoles roles={roles} />);
  fireEvent.keyDown(screen.getByRole("button", { name: "HR, Notes: Direct reports · Sees" }), { key: "Enter" });
  fireEvent.click(screen.getByRole("menuitemradio", { name: /^Writes/ }));
  fireEvent.click(await screen.findByRole("button", { name: "Save" }));
  const review = screen.getByRole("dialog", { name: "Save changes to HR?" });
  fireEvent.click(within(review).getByRole("button", { name: "Save" }));
  await waitFor(() => expect(mockSave).toHaveBeenCalledTimes(1));
  expect(mockSave).toHaveBeenCalledWith("hr", expect.objectContaining({ version: 1 }));
}, 30_000);

it("opens on the roles every company has, and keeps in the address what was picked", () => {
  mockAddress = "";
  render(<CompareRoles roles={roles} />);
  expect(screen.getAllByRole("columnheader")).toHaveLength(3);
  fireEvent.click(screen.getByRole("button", { name: "Take System owner out" }));
  expect(new URLSearchParams(window.location.search).get("roles")).toBe("all");
});

it("says whom a wide reach covers, and names what may be turned off", () => {
  const mute = ["ORG_CHANGES", "POLICIES", "DOCUMENTS", "COMPANY_NEWS"].map((kind) => right(`NOTIFICATION.${kind}`, "MANAGE", "COMPANY"));
  mockData.hr = { permissions: [right("PEOPLE.NOTES", "VIEW", "ALL_REPORTS")], version: 1 };
  mockData.all = { permissions: mute, version: 1 };
  render(<CompareRoles roles={roles} />);
  expect(screen.getByRole("button", { name: "HR, Notes: Direct reports and everyone below · Sees" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "HR, Mute notifications: All but Approvals" })).toBeInTheDocument();
});
