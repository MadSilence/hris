import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { RoleDraft } from "@/api/modules/operations/propose/draftRole";
import type { Role } from "@/models/role/Role";
import { partialMock } from "@/test/types";
import NewRoleContainer from "./NewRoleContainer";
import { roleDraftHref } from "./roleDraftHandoff";

let mockQuery = "";
const mockReplace = jest.fn();
const mockCreate = jest.fn();
const mockPut = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn(), replace: mockReplace }),
  useSearchParams: () => new URLSearchParams(mockQuery),
}));
jest.mock("@/components/hooks/useUnsavedChangesGuard", () => ({ useUnsavedChangesGuard: () => ({ pendingHref: null, stay: jest.fn(), leave: jest.fn() }) }));
jest.mock("@/components/providers/AppDataProvider", () => ({
  useAppDataContext: () => ({ internalApiClient: { get: async () => ({ permissions: [], version: 1 }), put: mockPut } }),
}));
const mockRoles = [partialMock<Role>({ id: "all", name: "All employees", isDefault: true })];
jest.mock("@/components/hooks/useRoles", () => ({ useRoles: () => ({ data: mockRoles, isError: false }), useInvalidateRolesQuery: () => jest.fn() }));
const mockEveryone = { data: { permissions: [], version: 1 } };
jest.mock("../hooks/useRolePermissions", () => ({ useRolePermissions: () => mockEveryone }));
jest.mock("../hooks/Role/useCreateRoleAction/useCreateRoleAction", () => ({ useCreateRoleAction: () => ({ mutateAsync: mockCreate }) }));
jest.mock("../hooks/Role/useDuplicateRoleAction/useDuplicateRoleAction", () => ({ useDuplicateRoleAction: () => ({ mutateAsync: jest.fn() }) }));
jest.mock("@/components/hooks/useUserFields", () => ({ useUserFields: () => ({ data: [] }) }));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn(), showError: jest.fn() }));

const draft: RoleDraft = {
  name: "Accountants", description: null, copyOf: null,
  permissions: [{ resourceCode: "PEOPLE.SALARY", action: "VIEW", scopes: ["COMPANY"] }],
  gives: [{ thing: "salary", whose: "company", level: "sees" }],
};
const show = () => render(<QueryClientProvider client={new QueryClient()}><NewRoleContainer /></QueryClientProvider>);

beforeEach(() => {
  jest.clearAllMocks();
  mockQuery = roleDraftHref(draft).split("?")[1];
});

const save = async () => {
  await userEvent.click(await screen.findByRole("button", { name: /^Save/ }));
  await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Save" }));
};

it("opens the draft unsaved, and makes the role with its access only on Save", async () => {
  mockCreate.mockResolvedValue({ id: "new" });
  show();
  expect(await screen.findByText("Salary")).toBeInTheDocument();
  expect(screen.queryByText(/adds nothing yet/)).toBeNull();
  expect(mockCreate).not.toHaveBeenCalled();
  await save();
  await waitFor(() => expect(mockReplace).toHaveBeenCalledWith("/settings/people/roles/new"));
  expect(mockCreate).toHaveBeenCalledWith({ name: "Accountants" });
  expect(mockPut).toHaveBeenCalledWith("/roles/new/permissions", { permissions: draft.permissions, version: 1 });
});

it("does not make a second role when only its access was refused", async () => {
  mockCreate.mockResolvedValue({ id: "made" });
  mockPut.mockRejectedValueOnce(new Error("no"));
  show();
  await save();
  const dialog = await screen.findByRole("dialog");
  await waitFor(() => expect(mockPut).toHaveBeenCalledTimes(1));
  await userEvent.click(within(dialog).getByRole("button", { name: "Save" }));
  await waitFor(() => expect(mockReplace).toHaveBeenCalled());
  expect(mockCreate).toHaveBeenCalledTimes(1);
});

it("says so when the draft is gone", async () => {
  mockQuery = "draft=unknown";
  show();
  expect(await screen.findByText("This draft is no longer here")).toBeInTheDocument();
});

it("shows the draft that was opened last, not the one the page began with", async () => {
  const { rerender } = show();
  expect(await screen.findByRole("heading", { name: "Accountants" })).toBeInTheDocument();
  mockQuery = roleDraftHref({ ...draft, name: "Auditors" }).split("?")[1];
  rerender(<QueryClientProvider client={new QueryClient()}><NewRoleContainer /></QueryClientProvider>);
  expect(await screen.findByRole("heading", { name: "Auditors" })).toBeInTheDocument();
});
