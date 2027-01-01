import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Role } from "@/models/role/Role";
import { partialMock } from "@/test/types";
import { NewRoleDialog } from "./NewRoleDialog";

const mockAsk = jest.fn();
jest.mock("@/components/providers/AssistantContext", () => ({
  ...jest.requireActual<object>("@/components/providers/AssistantContext"),
  useAssistant: () => ({ ask: mockAsk }),
}));
const mockCreate = jest.fn();
const mockDuplicate = jest.fn();
jest.mock("../hooks/Role/useCreateRoleAction/useCreateRoleAction", () => ({ useCreateRoleAction: () => ({ mutateAsync: mockCreate, isPending: false }) }));
jest.mock("../hooks/Role/useDuplicateRoleAction/useDuplicateRoleAction", () => ({ useDuplicateRoleAction: () => ({ mutateAsync: mockDuplicate, isPending: false }) }));
jest.mock("../page/useRoleGrid", () => ({ useRoleAccessGrid: () => ({ draft: {}, base: {} }) }));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn(), showError: jest.fn() }));

const role = (over: Partial<Role>) => partialMock<Role>({
  systemOwner: false, isDefault: false, isAdmin: false, isManager: false, isTeamLead: false, archived: false, userCount: 4, ...over,
});
const roles = [
  role({ id: "o", name: "System owner", systemOwner: true }),
  role({ id: "p", name: "Payroll" }),
  role({ id: "c", name: "Payroll (copy)" }),
  role({ id: "x", name: "Old", archived: true }),
  role({ id: "b", name: "Beyond", locked: "BEYOND_YOURS" }),
];
const onCreated = jest.fn();
const show = () => render(<NewRoleDialog open roles={roles} onOpenChange={jest.fn()} onCreated={onCreated} />);

beforeEach(() => jest.clearAllMocks());

it("offers the roles the reader may copy: not the owner's, an archived one or one beyond their own access", () => {
  show();
  expect(screen.getByRole("button", { name: /Payroll \(copy\)/ })).toBeInTheDocument();
  for (const name of ["System owner", "Old", "Beyond"]) expect(screen.queryByText(name)).toBeNull();
});

it("copies a role under a free name and opens it", async () => {
  mockDuplicate.mockResolvedValue({ id: "new" });
  show();
  await userEvent.click(screen.getAllByRole("button", { name: /Payroll/ })[0]);
  expect(mockDuplicate).toHaveBeenCalledWith({ id: "p", name: "Payroll (copy) 2" });
  await waitFor(() => expect(onCreated).toHaveBeenCalledWith("new"));
});

it("starts from scratch with nothing to fill in, and stays open when refused", async () => {
  mockCreate.mockRejectedValue(new Error("no"));
  show();
  await userEvent.click(screen.getByRole("button", { name: "Start from scratch" }));
  expect(mockCreate).toHaveBeenCalledWith({ name: "New role" });
  expect(onCreated).not.toHaveBeenCalled();
});

it("hands what was described to noddo AI, and nothing when nothing was", async () => {
  show();
  await userEvent.click(screen.getByRole("button", { name: "Draft with AI" }));
  expect(mockAsk).not.toHaveBeenCalled();
  expect(screen.getByText("Write a few words first")).toBeInTheDocument();
  await userEvent.type(screen.getByLabelText("Describe what this role does"), "Accountants who see pay");
  await userEvent.click(screen.getByRole("button", { name: "Draft with AI" }));
  expect(mockAsk).toHaveBeenCalledWith(expect.stringContaining("Accountants who see pay"), []);
  expect(mockCreate).not.toHaveBeenCalled();
});
