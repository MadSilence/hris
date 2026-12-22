import { fireEvent, render, screen } from "@testing-library/react";
import RolePermissionsContainer from "./RolePermissionsContainer";

// One object for every render, as react-query gives: a fresh one each time would reload the draft forever.
const loaded = {
  data: {
    version: 3,
    permissions: [{
      resourceCode: "PEOPLE.PROFILE", action: "VIEW", scopes: ["CUSTOM"],
      scopeFilters: { filters: [{ field: "sys:office", operator: "eq", value: "berlin" }] },
    }],
  },
  isLoading: false, error: null, save: jest.fn(), saving: false, saveError: null,
};
jest.mock("@/components/modules/settings/modules/roles/hooks/useRolePermissions", () => ({
  useRolePermissions: () => loaded,
}));
const roles = { data: [{ id: "payroll", systemOwner: false }], isLoading: false };
jest.mock("@/components/modules/settings/modules/roles/hooks/useRoles", () => ({
  useRoles: () => roles,
}));
jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: () => true }));
jest.mock("@/components/hooks/useUnsavedChangesGuard", () => ({
  useUnsavedChangesGuard: () => ({ pendingHref: null, stay: jest.fn(), leave: jest.fn() }),
}));
jest.mock("./ScopeFilterModal", () => ({
  ScopeFilterModal: ({ onConfirmAction }: { onConfirmAction: (segment: unknown) => void }) => (
    <button type="button" onClick={() => onConfirmAction({ filters: [{ field: "sys:office", operator: "eq", value: "paris" }] })}>
      apply conditions
    </button>
  ),
}));
jest.mock("./RolePermissionsSummaryModal", () => ({
  RolePermissionsSummaryModal: ({ isOpen, changes }: { isOpen: boolean; changes: unknown[] }) =>
    isOpen ? <p>{`${changes.length} changes`}</p> : null,
}));

const changeTheCondition = () => {
  fireEvent.click(screen.getByRole("button", { name: /1 condition/i }));
  fireEvent.click(screen.getByRole("button", { name: "apply conditions" }));
};

describe("RolePermissionsContainer", () => {
  it("lists a changed condition in the review, though the scope stayed custom", () => {
    render(<RolePermissionsContainer roleId="payroll"/>);
    changeTheCondition();
    fireEvent.click(screen.getByRole("button", { name: "Review & Save" }));
    expect(screen.getByText("1 changes")).toBeInTheDocument();
  });

  it("puts a changed condition back on Reset", () => {
    render(<RolePermissionsContainer roleId="payroll"/>);
    changeTheCondition();
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.queryByRole("button", { name: "Reset" })).not.toBeInTheDocument();
  });
});
