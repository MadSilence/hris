import { ComponentProps } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  DeleteRoleModal
} from "@/components/modules/settings/modules/roles/components/RolesPageContainer/modules/RolesTable/modals/DeleteRoleModal/DeleteRoleModal";
import { BackendUnavailableError } from "@/components/clients/exceptions";

const renderModal = (
  props?: Partial<ComponentProps<typeof DeleteRoleModal>>,
) => {
  const defaultProps: ComponentProps<typeof DeleteRoleModal> = {
    isOpen: true,
    isLoading: false,
    roleName: "Admin",
    onConfirmAction: jest.fn(),
    onRequestCloseAction: jest.fn(),
  };

  const mergedProps = { ...defaultProps, ...props };

  return {
    ...render(<DeleteRoleModal {...mergedProps} />),
    props: mergedProps,
  };
};

describe("DeleteRoleModal", () => {
  afterEach(() => jest.clearAllMocks());

  it("does not render when closed", () => {
    renderModal({ isOpen: false });

    expect(
      screen.queryByRole("heading", { name: /delete role/i }),
    ).not.toBeInTheDocument();
  });

  it("renders role content", () => {
    renderModal();

    expect(
      screen.getByRole("heading", { name: /delete role/i }),
    ).toBeInTheDocument();

    expect(screen.getByText("Admin")).toBeInTheDocument();

    expect(
      screen.getByText(/users assigned to this role may lose access/i),
    ).toBeInTheDocument();
  });

  it("renders fallback role name", () => {
    renderModal({ roleName: undefined });

    expect(screen.getByText(/the selected role/i)).toBeInTheDocument();
  });

  it("calls confirm action", () => {
    const onConfirmAction = jest.fn();

    renderModal({ onConfirmAction });

    fireEvent.click(screen.getByRole("button", { name: /delete role/i }));

    expect(onConfirmAction).toHaveBeenCalledTimes(1);
  });

  it("calls request close action", () => {
    const onRequestCloseAction = jest.fn();

    renderModal({ onRequestCloseAction });

    fireEvent.click(screen.getByRole("button", { name: /cancel/i }));

    expect(onRequestCloseAction).toHaveBeenCalledTimes(1);
  });

  it("disables actions while loading", () => {
    const onConfirmAction = jest.fn();
    const onRequestCloseAction = jest.fn();

    renderModal({ isLoading: true, onConfirmAction, onRequestCloseAction });

    expect(screen.getByRole("button", { name: /cancel/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /delete role/i })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: /cancel/i }));
    fireEvent.click(screen.getByRole("button", { name: /delete role/i }));

    expect(onConfirmAction).not.toHaveBeenCalled();
    expect(onRequestCloseAction).not.toHaveBeenCalled();
  });

  /** An impact that could not be read must not look like a role with no holders. */
  it("says the impact is unknown when it could not be read", () => {
    renderModal({ impact: null, impactError: new BackendUnavailableError("boom") });

    expect(screen.getByText(/could not reach the server/i)).toBeInTheDocument();
    expect(screen.getByText(/unknown/i)).toBeInTheDocument();
    expect(
      screen.queryByText(/may lose access to systems and workflows/i),
    ).not.toBeInTheDocument();
  });

  it("keeps the generic warning when there is simply no impact yet", () => {
    renderModal({ impact: null });

    expect(
      screen.getByText(/may lose access to systems and workflows/i),
    ).toBeInTheDocument();
  });

  it("says the role's assignment rules are removed with it", () => {
    renderModal({
      impact: { roleName: "Admin", peopleCount: 2, peopleLosingLastRole: 0, assignmentRuleCount: 1, automations: [], holders: [], leavePolicies: [] },
    });

    expect(screen.getByText("1 assignment rule will be removed.")).toBeInTheDocument();
  });
});

describe("DeleteRoleModal names everybody it reaches", () => {
  it("lists the holders and the leave policies that will ask Admin instead", () => {
    renderModal({
      impact: {
        roleName: "Payroll", peopleCount: 3, peopleLosingLastRole: 1, assignmentRuleCount: 0, automations: [],
        holders: ["Ann Lee", "Bo Kim"], leavePolicies: ["Vacation"],
      },
    });

    expect(screen.getByText("Who: Ann Lee, Bo Kim and 1 more.")).toBeInTheDocument();
    expect(screen.getByText(/Leave policy Vacation asks this role.*Admin will be asked instead/)).toBeInTheDocument();
    expect(screen.getByText(/Nobody is notified/)).toBeInTheDocument();
  });
});
