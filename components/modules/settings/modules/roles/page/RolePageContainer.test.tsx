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
  useRoleFieldAccess: () => ({ data: mockFieldAccess, save: mockSaveFields, saving: false }),
}));
const mockFieldAccess = { fields: [], version: 4 };
jest.mock("@/components/modules/organization/hooks/useUserFields/useUserFields", () => ({ useUserFields: () => mockFields }));
jest.mock("@/components/modules/organization/hooks/useUserFields", () => ({ useUserFields: () => mockFields }));
const mockFields = { data: [partialMock<FieldDTO>({ id: "sys:phone", key: "phone", label: "Mobile phone", isSystem: true })] };
jest.mock("@/components/modules/settings/modules/attributes/hooks/AttributeGroup/useAttributeGroups", () => ({
  useAttributeGroups: () => mockGroups,
}));
const mockGroups = {
  data: [partialMock<AttributeGroup>({
    id: "g", name: "Personal", sortOrder: 1, attributes: [], systemFields: [partialMock({ fieldId: "sys:phone", sortOrder: 1 })],
  })],
};
jest.mock("@/components/audience/assignment/AssignPeopleModal", () => ({ AssignPeopleModal: () => null }));
jest.mock("./RoleActionDialog", () => ({ RoleActionDialog: ({ kind }: { kind: string }) => <div>dialog {kind}</div> }));
jest.mock("./AddRolePeopleDialog", () => ({ AddRolePeopleDialog: () => null }));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn() }));

const role = (part: Partial<Role>): Role => partialMock<Role>({
  systemOwner: false, isDefault: false, isAdmin: false, isManager: false, archived: false, userCount: 2, givable: true, locked: null, ...part,
});
const right = (resourceCode: string, action: string, scope: string) => partialMock<RolePermissionDTO>({
  resourceCode: resourceCode as RolePermissionDTO["resourceCode"], action: action as RolePermissionDTO["action"],
  scopes: [scope] as RolePermissionDTO["scopes"],
});

beforeEach(() => {
  mockTab = null;
  mockActions = ["VIEW", "EDIT", "MANAGE"];
  mockSaveAccess.mockReset().mockResolvedValue(undefined);
  mockSaveFields.mockReset().mockResolvedValue(undefined);
  mockRoles = [role({ id: "hr", name: "HR" }), role({ id: "all", name: "Default user", isDefault: true })];
  mockGrants = { hr: [right("PEOPLE.NOTES", "VIEW", "DIRECT_REPORTS")], all: [right("ORG.TEAM", "VIEW", "COMPANY")] };
});

const open = (roleId: string) =>
  render(<QueryClientProvider client={new QueryClient()}><RolePageContainer roleId={roleId} /></QueryClientProvider>);
const box = (name: string | RegExp) => screen.getByRole("button", { name });
const pick = (name: string | RegExp, item: RegExp, as: "menuitemradio" | "menuitemcheckbox" = "menuitemradio") => {
  fireEvent.keyDown(box(name), { key: "Enter" });
  fireEvent.click(screen.getByRole(as, { name: item }));
};

it("opens on what the role adds, and says how much that is", () => {
  open("hr");
  expect(screen.getByRole("radio", { name: "What HR can do" })).toBeChecked();
  expect(box("Notes, Direct reports: Sees")).toBeInTheDocument();
  expect(screen.queryByText("Teams")).not.toBeInTheDocument();
  expect(screen.getByText("1 of 37 things. Everything else: no access.")).toBeInTheDocument();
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

it("says why the reader's own role cannot be changed, and opens no box", () => {
  mockRoles = [role({ id: "hr", name: "HR", locked: "HELD_BY_YOU" })];
  open("hr");
  expect(screen.getByText(/You have this role, so you can’t change it/)).toBeInTheDocument();
  expect(screen.getByRole("img", { name: "Notes, Direct reports: Sees" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Role actions" })).not.toBeInTheDocument();
});

it("leaves out what a viewer cannot do", () => {
  mockActions = ["VIEW"];
  open("hr");
  expect(screen.queryByRole("button", { name: "Duplicate" })).not.toBeInTheDocument();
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
    fields: [{ fieldId: "sys:phone", viewScopes: ["DIRECT_REPORTS", "ALL_REPORTS"], editScopes: [], manageScopes: [] }],
    version: 4,
  }));
});

it("says a role that is gone is gone", () => {
  open("nope");
  expect(screen.getByRole("heading", { name: "Role not found" })).toBeInTheDocument();
});
