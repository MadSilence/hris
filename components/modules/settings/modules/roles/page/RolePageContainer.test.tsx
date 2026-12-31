import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { RolePermissionDTO } from "@/api/modules/roles/dto/RolePermissionsDTO";
import type { AttributeGroup } from "@/models/attribute";
import type { Role } from "@/models/role/Role";
import type { FieldDTO } from "@/models/user/fields";
import { partialMock } from "@/test/types";
import RolePageContainer from "./RolePageContainer";

let mockTab: string | null = null;
let mockActions = ["VIEW", "EDIT", "MANAGE"];
let mockRoles: Role[];
let mockGrants: Record<string, RolePermissionDTO[]>;
const mockSaveAccess = jest.fn();
const mockSaveFields = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn() }),
  useSearchParams: () => new URLSearchParams(mockTab ? { tab: mockTab } : {}),
}));
jest.mock("@/components/auth/useAccess", () => ({
  useAccess: () => ({ access: {} }),
  useCanAccess: (_: string, action: string) => mockActions.includes(action),
}));
jest.mock("@/components/hooks/useUnsavedChangesGuard", () => ({
  useUnsavedChangesGuard: () => ({ pendingHref: null, stay: jest.fn(), leave: jest.fn() }),
}));
jest.mock("../hooks/useRoles", () => ({ useRoles: () => ({ data: mockRoles, isError: false }) }));
jest.mock("../hooks/useRolePermissions", () => ({
  useRolePermissions: (id: string) => ({ data: { permissions: mockGrants[id] ?? [], version: 4 }, save: mockSaveAccess, saving: false }),
}));
jest.mock("../hooks/useRoleFieldAccess", () => ({
  useRoleFieldAccess: (id: string) => ({ data: id === "all" ? { fields: mockEveryoneFields, version: 1 } : mockFieldAccess, save: mockSaveFields, saving: false }),
}));
const mockFieldAccess: { fields: unknown[]; version: number } = { fields: [], version: 4 };
let mockEveryoneFields: unknown[] = [];
jest.mock("@/components/hooks/useUserFields", () => ({ useUserFields: () => mockFields }));
const mockFields = { data: [partialMock<FieldDTO>({ id: "sys:phone", key: "phone", label: "Mobile phone", isSystem: true })] };
jest.mock("@/components/modules/settings/modules/attributes/hooks/AttributeGroup/useAttributeGroups", () => ({
  useAttributeGroups: () => mockGroups,
}));
const mockGroups = {
  data: [partialMock<AttributeGroup>({
    id: "g", name: "Personal", sortOrder: 1, attributes: [], systemFields: [partialMock({ fieldId: "sys:phone", sortOrder: 1 })],
  })],
};
jest.mock("./RoleActionDialog", () => ({ RoleActionDialog: ({ kind }: { kind: string }) => <div>dialog {kind}</div> }));
jest.mock("./AddRolePeopleDialog", () => ({ AddRolePeopleDialog: () => null }));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn(), showError: jest.fn() }));
const mockRename = jest.fn();
jest.mock("../hooks/Role/useRenameRoleAction/useRenameRoleAction", () => ({ useRenameRoleAction: () => ({ mutateAsync: mockRename }) }));

const role = (part: Partial<Role>): Role => partialMock<Role>({
  systemOwner: false, isDefault: false, isAdmin: false, isManager: false, isTeamLead: false, archived: false, userCount: 2, givable: true, locked: null, ...part,
});
const right = (resourceCode: string, action: string, scope: string) => partialMock<RolePermissionDTO>({
  resourceCode: resourceCode as RolePermissionDTO["resourceCode"], action: action as RolePermissionDTO["action"],
  scopes: [scope] as RolePermissionDTO["scopes"],
});

beforeEach(() => {
  mockTab = null;
  mockEveryoneFields = [];
  mockActions = ["VIEW", "EDIT", "MANAGE"];
  mockSaveAccess.mockReset().mockResolvedValue(undefined);
  mockSaveFields.mockReset().mockResolvedValue(undefined);
  mockRoles = [role({ id: "hr", name: "HR" }), role({ id: "all", name: "All employees", isDefault: true })];
  mockGrants = { hr: [right("PEOPLE.NOTES", "VIEW", "DIRECT_REPORTS")], all: [right("ORG.TEAM", "VIEW", "COMPANY")] };
});

const open = (roleId: string) =>
  render(<QueryClientProvider client={new QueryClient()}><RolePageContainer roleId={roleId} /></QueryClientProvider>);
const menuItems = () => {
  fireEvent.keyDown(screen.getByRole("button", { name: "Role actions" }), { key: "Enter" });
  return screen.getAllByRole("menuitem").map((item) => item.textContent);
};
const box = (name: string | RegExp) => screen.getByRole("button", { name });
const pick = (name: string | RegExp, item: RegExp, as: "menuitemradio" | "menuitemcheckbox" = "menuitemradio") => {
  fireEvent.keyDown(box(name), { key: "Enter" });
  fireEvent.click(screen.getByRole(as, { name: item }));
};

it("opens on what the role adds, what everyone has folded under it, and says how much that is", () => {
  open("hr");
  expect(screen.getByRole("radio", { name: "What HR can do" })).toBeChecked();
  expect(box("Notes, Direct reports: Sees")).toBeInTheDocument();
  expect(screen.queryByText("Teams")).not.toBeInTheDocument();
  expect(screen.queryByText("Departments")).not.toBeInTheDocument();
  expect(screen.getByText("1 of 37 things, plus what everyone has. Everything else: no access.")).toBeInTheDocument();
  expect(screen.getByText("What HR adds")).toBeInTheDocument();
  fireEvent.click(box("Show what everyone has"));
  expect(box("Teams, Whole company: Sees")).toBeInTheDocument();
});

it("saves a changed box through the review, the lower levels with it", async () => {
  open("hr");
  pick("Notes, Direct reports: Sees", /^Writes/);
  expect(screen.getByText("1 change")).toBeInTheDocument();
  fireEvent.click(box("Save"));
  const review = screen.getByRole("dialog", { name: "Save changes to HR?" });
  expect(within(review).getAllByRole("listitem")).toHaveLength(1);
  expect(mockSaveAccess).not.toHaveBeenCalled();
  fireEvent.click(within(review).getByRole("button", { name: "Save" }));
  await waitFor(() => expect(mockSaveAccess).toHaveBeenCalledWith({
    permissions: [
      expect.objectContaining({ resourceCode: "PEOPLE.NOTES", action: "VIEW", scopes: ["DIRECT_REPORTS"] }),
      expect.objectContaining({ resourceCode: "PEOPLE.NOTES", action: "EDIT", scopes: ["DIRECT_REPORTS"] }),
    ],
    version: 4,
  }));
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
});

it("reads the Team lead role's team as the teams they lead, and saves it so", async () => {
  mockRoles = [role({ id: "lead", name: "Team lead", isTeamLead: true }), role({ id: "all", name: "All employees", isDefault: true })];
  mockGrants = { lead: [right("PEOPLE.NOTES", "VIEW", "LED_TEAMS"), right("PEOPLE.TIME_OFF", "VIEW", "MY_TEAM")], all: [] };
  open("lead");
  expect(screen.getByText("Teams they lead")).toBeInTheDocument();
  pick("Notes, Teams they lead: Sees", /^Writes/);
  fireEvent.click(box("Save"));
  const review = screen.getByRole("dialog");
  expect(within(review).getByText("the people in the teams they lead")).toBeInTheDocument();
  fireEvent.click(within(review).getByRole("button", { name: "Save" }));
  await waitFor(() => expect(mockSaveAccess).toHaveBeenCalled());
  const { permissions } = mockSaveAccess.mock.calls[0][0] as { permissions: RolePermissionDTO[] };
  expect(permissions.map((one) => [one.resourceCode, one.action, one.scopes])).toEqual(expect.arrayContaining([
    ["PEOPLE.NOTES", "EDIT", ["LED_TEAMS"]],
    ["PEOPLE.TIME_OFF", "VIEW", ["MY_TEAM"]],
  ]));
});

it("drops the save bar once a box is back to what it was", () => {
  open("hr");
  pick("Notes, Direct reports: Sees", /^No access/);
  expect(screen.getByText("1 change")).toBeInTheDocument();
  pick("Notes, Direct reports: No access", /^Sees/);
  expect(screen.queryByText("1 change")).not.toBeInTheDocument();
});

it("shows everything in groups, what everyone has included", () => {
  open("hr");
  fireEvent.click(screen.getByRole("radio", { name: "Everything" }));
  expect(box("Teams, Whole company: Sees")).toBeInTheDocument();
  fireEvent.click(box("Fold Company"));
  expect(screen.queryByText("Teams")).not.toBeInTheDocument();
});

it("offers logging in as somebody to Admin alone", () => {
  const { unmount } = open("hr");
  fireEvent.click(screen.getByRole("radio", { name: "Everything" }));
  expect(screen.getByText("Only Admin and the System owner")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /Log in as someone else/ })).not.toBeInTheDocument();
  unmount();
  mockRoles = [role({ id: "hr", name: "Admin", isAdmin: true }), mockRoles[1]];
  open("hr");
  fireEvent.click(screen.getByRole("radio", { name: "Everything" }));
  expect(box(/Log in as someone else/)).toBeInTheDocument();
});

it("says why the reader's own role cannot be changed, and opens no box", () => {
  mockRoles = [role({ id: "hr", name: "HR", locked: "HELD_BY_YOU" })];
  open("hr");
  expect(screen.getByText(/You have this role, so you can’t change it/)).toBeInTheDocument();
  expect(screen.getByRole("img", { name: "Notes, Direct reports: Sees" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Role actions" })).not.toBeInTheDocument();
  expect(box("Duplicate")).toBeInTheDocument();
});

it("does everything rare from one menu, and says under the title what the role is for", () => {
  mockRoles = [role({ id: "hr", name: "HR", description: "Hires people and runs interviews" }), mockRoles[1]];
  open("hr");
  expect(screen.getByText("Hires people and runs interviews")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Duplicate" })).not.toBeInTheDocument();
  expect(menuItems()).toEqual(["Edit name and description", "Duplicate", "Archive role", "Delete role"]);
});

it("offers only a copy of a role every company has", () => {
  open("all");
  expect(screen.queryByRole("button", { name: "Role actions" })).not.toBeInTheDocument();
  fireEvent.click(box("Duplicate"));
  expect(screen.getByText("dialog duplicate")).toBeInTheDocument();
});

it("says who archived a role, and leads with bringing it back", () => {
  mockRoles = [role({ id: "hr", name: "HR", archived: true, archivedAt: "2025-12-12T10:00:00", archivedByName: "Lena Novak" }), mockRoles[1]];
  open("hr");
  expect(screen.getByText("Archived 12 Dec 2025 by Lena Novak")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Add people" })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Unarchive" }));
  expect(screen.getByText("dialog restore")).toBeInTheDocument();
});

it("leaves out what a viewer cannot do", () => {
  mockActions = ["VIEW"];
  open("hr");
  expect(screen.queryByRole("button", { name: "Role actions" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Add people" })).not.toBeInTheDocument();
});

it("tells a role that adds nothing what to do", () => {
  mockGrants = { all: [right("ORG.TEAM", "VIEW", "COMPANY")] };
  open("hr");
  expect(screen.getByText(/HR adds nothing yet/)).toBeInTheDocument();
  expect(box("Teams, Whole company: Sees")).toBeInTheDocument();
});

it("changes a profile field for the direct reports and everyone below", async () => {
  mockTab = "field-access";
  open("hr");
  fireEvent.click(screen.getByRole("radio", { name: "Every field" }));
  pick("Mobile phone, Direct reports: No access", /^Sees/);
  pick("Mobile phone, Direct reports: Sees", /^Include everyone below/, "menuitemcheckbox");
  fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  const review = screen.getByRole("dialog", { name: "Save changes to HR?" });
  expect(within(review).getByRole("listitem")).toHaveTextContent("Mobile phone, for everyone below them: Sees");
  fireEvent.click(within(review).getByRole("button", { name: "Save" }));
  await waitFor(() => expect(mockSaveFields).toHaveBeenCalledWith({
    fields: [{ fieldId: "sys:phone", viewScopes: ["DIRECT_REPORTS", "ALL_REPORTS"], editScopes: [], manageScopes: [], askScopes: [] }],
    version: 4,
  }));
});

it("says a role that is gone is gone", () => {
  open("nope");
  expect(screen.getAllByText("Role not found")).toHaveLength(1);
  expect(screen.getByRole("heading", { name: "Role not found" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Open roles" })).toHaveAttribute("href", expect.stringContaining("/roles"));
});

it("lets a reader who cannot change the role read whom a Chosen people box reaches", () => {
  mockActions = ["VIEW"];
  mockGrants.hr = [partialMock<RolePermissionDTO>({
    resourceCode: "PEOPLE.NOTES", action: "VIEW", scopes: ["CUSTOM"],
    scopeFilters: { filters: [{ field: "sys:phone", op: "eq", value: "1" }], excludeUserIds: [] },
  })];
  open("hr");
  fireEvent.click(box(/^Notes, Chosen people/));
  const dialog = screen.getByRole("dialog");
  expect(within(dialog).queryByRole("button", { name: "Done" })).toBeNull();
  within(dialog).getAllByRole("group").forEach((conditions) => expect(conditions).toBeDisabled());
  fireEvent.click(within(dialog).getAllByRole("button", { name: "Close" })[0]);
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("keeps every field in its place while one is changed, until the view is switched", () => {
  mockTab = "field-access";
  const phone = mockFields.data[0];
  mockFields.data = [phone, partialMock<FieldDTO>({ id: "sys:city", key: "city", label: "City", isSystem: true, configurable: false })];
  mockGroups.data[0].systemFields = [partialMock({ fieldId: "sys:phone", sortOrder: 1 }), partialMock({ fieldId: "sys:city", sortOrder: 2 })];
  mockFieldAccess.fields = [];
  mockEveryoneFields = [{ fieldId: "sys:phone", viewScopes: ["COMPANY"], editScopes: [], manageScopes: [], askScopes: [] }];
  open("hr");
  expect(screen.getByText("City")).toBeInTheDocument();
  pick("Mobile phone, Whole company: Sees", /^Changes/);
  expect(screen.getByText("City")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("radio", { name: "Every field" }));
  fireEvent.click(screen.getByRole("radio", { name: "What HR can see" }));
  expect(screen.queryByText("City")).not.toBeInTheDocument();
  expect(screen.getByText("Mobile phone")).toBeInTheDocument();
});

it("moves no row out of what everyone has while it is being changed", () => {
  open("hr");
  fireEvent.click(box("Show what everyone has"));
  pick("Teams, Whole company: Sees", /^Manages/);
  expect(box("Fold what everyone has")).toHaveTextContent("4");
  expect(box("Teams, Whole company: Manages")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("radio", { name: "Everything" }));
  fireEvent.click(screen.getByRole("radio", { name: "What HR can do" }));
  expect(box("Fold what everyone has")).toHaveTextContent("3");
  expect(box("Teams, Whole company: Manages")).toBeInTheDocument();
});

it("shows the System owner's rights as words, with nothing to click and no chosen people", () => {
  mockRoles = [role({ id: "own", name: "System owner", systemOwner: true, locked: "SYSTEM_OWNER" }), mockRoles[1]];
  open("own");
  expect(screen.getByRole("img", { name: "Notes, Whole company: Manages" })).toBeInTheDocument();
  expect(screen.queryByRole("columnheader", { name: "Chosen people" })).not.toBeInTheDocument();
  expect(screen.queryByText("What everyone has")).not.toBeInTheDocument();
});

it("renames one of the company's own roles in its title, and not a role every company has", async () => {
  mockRename.mockResolvedValue(undefined);
  const { unmount } = open("hr");
  fireEvent.click(within(screen.getByRole("heading", { level: 1 })).getByRole("button", { name: "HR" }));
  const field = screen.getByRole("textbox", { name: "Rename" });
  fireEvent.change(field, { target: { value: "HR v2.0" } });
  fireEvent.keyDown(field, { key: "Enter" });
  await waitFor(() => expect(mockRename).toHaveBeenCalledWith(expect.objectContaining({ id: "hr", name: "HR v2.0" })));
  unmount();
  open("all");
  expect(within(screen.getByRole("heading", { level: 1 })).queryByRole("button")).toBeNull();
});
