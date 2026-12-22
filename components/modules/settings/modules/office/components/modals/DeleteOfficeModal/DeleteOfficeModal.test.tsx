import { ComponentProps } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { DeleteOfficeModal } from "./DeleteOfficeModal";
import { Office } from "@/models/office";

const mockOffice = {
  id: "1",
  name: "Berlin Office",
  isSystem: false,
  archived: false,
  headquarters: false,
  country: "DE",
  city: "Berlin",
} as Office;

const renderModal = (props?: Partial<ComponentProps<typeof DeleteOfficeModal>>) => {
  const defaultProps: ComponentProps<typeof DeleteOfficeModal> = {
    isOpen: true,
    isLoading: false,
    office: mockOffice,
    onConfirmAction: jest.fn(),
    onRequestCloseAction: jest.fn(),
  };

  const mergedProps = { ...defaultProps, ...props };

  return {
    ...render(<DeleteOfficeModal {...mergedProps} />),
    props: mergedProps,
  };
};

describe("DeleteOfficeModal", () => {
  afterEach(() => jest.clearAllMocks());

  it("does not render when closed", () => {
    renderModal({ isOpen: false });

    expect(
      screen.queryByRole("heading", { name: /permanently delete/i }),
    ).not.toBeInTheDocument();
  });

  it("renders the office name in the title and explains the consequence", () => {
    renderModal();

    expect(
      screen.getByRole("heading", { name: /permanently delete "berlin office" office\?/i }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(/this office will be permanently removed from the system/i),
    ).toBeInTheDocument();

    expect(screen.getByText(/this action cannot be undone/i)).toBeInTheDocument();
  });

  it("says what could not be checked, and still lets the delete go on", () => {
    renderModal({ impactError: true });

    expect(screen.getByText("Which assignment rules and flows this affects could not be checked.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /delete/i })).toBeEnabled();
  });

  it("calls confirm action", () => {
    const onConfirmAction = jest.fn();

    renderModal({ onConfirmAction });

    fireEvent.click(screen.getByRole("button", { name: /delete/i }));

    expect(onConfirmAction).toHaveBeenCalledTimes(1);
  });

  it("calls request close action", () => {
    const onRequestCloseAction = jest.fn();

    renderModal({ onRequestCloseAction });

    fireEvent.click(screen.getByRole("button", { name: /cancel/i }));

    expect(onRequestCloseAction).toHaveBeenCalledTimes(1);
  });

  it("ignores both actions while loading", () => {
    const onConfirmAction = jest.fn();
    const onRequestCloseAction = jest.fn();

    renderModal({ isLoading: true, onConfirmAction, onRequestCloseAction });

    fireEvent.click(screen.getByRole("button", { name: /cancel/i }));
    fireEvent.click(screen.getByRole("button", { name: /delete/i }));

    expect(onConfirmAction).not.toHaveBeenCalled();
    expect(onRequestCloseAction).not.toHaveBeenCalled();
  });

  it("names the flows the delete pauses", () => {
    renderModal({
      impact: { name: "Berlin Office", peopleCount: 0, people: [], assignmentRuleCount: 0, automations: ["Welcome to Berlin"] },
    });

    expect(
      screen.getByText("This flow acts on it and will be paused: Welcome to Berlin."),
    ).toBeInTheDocument();
  });

  it("says how many assignment rules go with the office, and nothing when there are none", () => {
    const impact = { name: "Berlin Office", peopleCount: 0, people: [], assignmentRuleCount: 2, automations: [] };
    const { rerender, props } = renderModal({ impact });

    expect(screen.getByText("2 assignment rules will be removed.")).toBeInTheDocument();

    rerender(<DeleteOfficeModal {...props} impact={{ ...impact, assignmentRuleCount: 0 }} />);
    expect(screen.queryByText(/assignment rules? will be removed/i)).not.toBeInTheDocument();
  });
});
