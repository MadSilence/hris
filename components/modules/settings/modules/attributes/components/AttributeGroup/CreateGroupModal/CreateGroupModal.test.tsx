import type { MockedFormProps } from "@/test/types";
import { ComponentProps } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { CreateGroupModal } from "./CreateGroupModal";

const mockCreateGroupForm = jest.fn();

jest.mock(
  "@/components/modules/settings/modules/attributes/components/AttributeGroup/CreateGroupForm",
  () => ({
    CreateGroupForm: (props: MockedFormProps) => {
      mockCreateGroupForm(props);

      return (
        <div>
          <input
            aria-label="Group name"
            disabled={props.isLoading}
            onChange={() => props.onDirtyChangeAction?.(true)}
          />

          <button
            type="button"
            disabled={props.isLoading}
            onClick={props.onCancelAction}
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={props.isLoading}
            onClick={() =>
              props.onSubmitAction({
                name: "HR",
                description: "",
              })
            }
          >
            Create
          </button>
        </div>
      );
    },
  }),
);

const renderModal = (
  props?: Partial<ComponentProps<typeof CreateGroupModal>>,
) => {
  const defaultProps: ComponentProps<typeof CreateGroupModal> = {
    isOpen: true,
    isLoading: false,
    onConfirmAction: jest.fn(),
    onRequestCloseAction: jest.fn(),
  };

  const mergedProps = {
    ...defaultProps,
    ...props,
  };

  return {
    ...render(<CreateGroupModal {...mergedProps} />),
    props: mergedProps,
  };
};

describe("CreateGroupModal", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders modal content", () => {
    renderModal();

    expect(
      screen.getByRole("heading", { name: /create section/i }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(/group related attributes into a section on the profile/i),
    ).toBeInTheDocument();

    expect(screen.getByLabelText(/group name/i)).toBeInTheDocument();
  });

  it("does not render when isOpen is false", () => {
    renderModal({ isOpen: false });

    expect(
      screen.queryByRole("heading", { name: /create section/i }),
    ).not.toBeInTheDocument();
  });

  it("passes loading state to form", () => {
    renderModal({ isLoading: true });

    expect(mockCreateGroupForm).toHaveBeenCalledWith(
      expect.objectContaining({
        isLoading: true,
      }),
    );

    expect(screen.getByLabelText(/group name/i)).toBeDisabled();
    expect(screen.getByRole("button", { name: /cancel/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /create/i })).toBeDisabled();
  });

  it("calls confirm action from form submit", () => {
    const onConfirmAction = jest.fn();

    renderModal({ onConfirmAction });

    fireEvent.click(screen.getByRole("button", { name: /create/i }));

    expect(onConfirmAction).toHaveBeenCalledWith({
      name: "HR",
      description: "",
    });
  });

  it("closes by Cancel when form is not dirty", () => {
    const onRequestCloseAction = jest.fn();

    renderModal({ onRequestCloseAction });

    fireEvent.click(screen.getByRole("button", { name: /cancel/i }));

    expect(onRequestCloseAction).toHaveBeenCalledTimes(1);
  });

  it("opens confirm cancel modal on Cancel when form is dirty", () => {
    const onRequestCloseAction = jest.fn();

    renderModal({ onRequestCloseAction });

    fireEvent.change(screen.getByLabelText(/group name/i), {
      target: { value: "HR" },
    });

    fireEvent.click(screen.getByRole("button", { name: /cancel/i }));

    expect(onRequestCloseAction).not.toHaveBeenCalled();

    expect(
      screen.getByRole("heading", { name: "Save your changes?" }),
    ).toBeInTheDocument();
  });

  it("keeps modal open when confirm cancel is cancelled", () => {
    const onRequestCloseAction = jest.fn();

    renderModal({ onRequestCloseAction });

    fireEvent.change(screen.getByLabelText(/group name/i), {
      target: { value: "HR" },
    });

    fireEvent.click(screen.getByRole("button", { name: /cancel/i }));
    fireEvent.click(screen.getByRole("button", { name: /keep editing/i }));

    expect(onRequestCloseAction).not.toHaveBeenCalled();

    expect(
      screen.getByRole("heading", { name: /create section/i }),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("heading", { name: "Save your changes?" }),
    ).not.toBeInTheDocument();
  });

  it("closes modal when dirty close is confirmed", () => {
    const onRequestCloseAction = jest.fn();

    renderModal({ onRequestCloseAction });

    fireEvent.change(screen.getByLabelText(/group name/i), {
      target: { value: "HR" },
    });

    fireEvent.click(screen.getByRole("button", { name: /cancel/i }));
    fireEvent.click(screen.getByRole("button", { name: "Don’t save" }));

    expect(onRequestCloseAction).toHaveBeenCalledTimes(1);
  });

  it("does not close while loading", () => {
    const onRequestCloseAction = jest.fn();

    renderModal({
      isLoading: true,
      onRequestCloseAction,
    });

    fireEvent.click(screen.getByRole("button", { name: /cancel/i }));

    expect(onRequestCloseAction).not.toHaveBeenCalled();

    expect(
      screen.queryByRole("heading", { name: "Save your changes?" }),
    ).not.toBeInTheDocument();
  });
});
