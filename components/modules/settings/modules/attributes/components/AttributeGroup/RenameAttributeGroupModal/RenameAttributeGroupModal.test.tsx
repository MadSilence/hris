import type { MockedFormProps } from "@/test/types";
import { ComponentProps } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { RenameAttributeGroupModal } from "./RenameAttributeGroupModal";

const mockRenameAttributeGroupForm = jest.fn();

jest.mock(
  "@/components/modules/settings/modules/attributes/components/AttributeGroup/RenameAttributeGroupForm",
  () => ({
    RenameAttributeGroupForm: (props: MockedFormProps) => {
      mockRenameAttributeGroupForm(props);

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
                description: "Who to call",
              })
            }
          >
            Save
          </button>
        </div>
      );
    },
  }),
);

const renderModal = (
  props?: Partial<ComponentProps<typeof RenameAttributeGroupModal>>,
) => {
  const defaultProps: ComponentProps<typeof RenameAttributeGroupModal> = {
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
    ...render(<RenameAttributeGroupModal {...mergedProps} />),
    props: mergedProps,
  };
};

describe("RenameAttributeGroupModal", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders modal content", () => {
    renderModal();

    expect(
      screen.getByRole("heading", { name: /edit section/i }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(/update the section name and the description shown under it/i),
    ).toBeInTheDocument();

    expect(screen.getByLabelText(/group name/i)).toBeInTheDocument();
  });

  it("hands the section's current name and description to the form", () => {
    renderModal({ initialName: "Uniform", initialDescription: "Sizes for the kit order" });

    expect(mockRenameAttributeGroupForm).toHaveBeenCalledWith(
      expect.objectContaining({
        initialName: "Uniform",
        initialDescription: "Sizes for the kit order",
      }),
    );
  });

  it("shows a refusal from the server inside the dialog", () => {
    renderModal({ errorMessage: "A group with this name already exists." });

    expect(screen.getByRole("alert")).toHaveTextContent(/a group with this name already exists/i);
  });

  it("does not render when isOpen is false", () => {
    renderModal({ isOpen: false });

    expect(
      screen.queryByRole("heading", { name: /edit section/i }),
    ).not.toBeInTheDocument();
  });

  it("passes loading state to form", () => {
    renderModal({ isLoading: true });

    expect(mockRenameAttributeGroupForm).toHaveBeenCalledWith(
      expect.objectContaining({
        isLoading: true,
      }),
    );

    expect(screen.getByLabelText(/group name/i)).toBeDisabled();
    expect(screen.getByRole("button", { name: /cancel/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /save/i })).toBeDisabled();
  });

  it("calls confirm action from form submit", () => {
    const onConfirmAction = jest.fn();

    renderModal({ onConfirmAction });

    fireEvent.click(screen.getByRole("button", { name: /save/i }));

    expect(onConfirmAction).toHaveBeenCalledWith({
      name: "HR",
      description: "Who to call",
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
      screen.getByRole("heading", { name: /edit section/i }),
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
