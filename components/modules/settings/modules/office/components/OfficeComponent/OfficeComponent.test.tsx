import { fireEvent, render, screen } from "@testing-library/react";

import { OfficeComponent } from "./OfficeComponent";
import { ActionStatus } from "@/components/models/ActionStatus";
import { useCreateOfficeAction } from "@/components/modules/settings/modules/office/hooks/useCreateOfficeAction";

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock("@/components/modules/settings/modules/office/hooks/useCreateOfficeAction");
let mockArchive: { mutate: jest.Mock; reset: jest.Mock; isPending: boolean; data?: unknown } = {
  mutate: jest.fn(),
  reset: jest.fn(),
  isPending: false,
};
jest.mock("@/components/modules/settings/modules/office/hooks/useArchiveOfficeAction", () => ({
  useArchiveOfficeAction: () => mockArchive,
  useRestoreOfficeAction: () => ({ mutate: jest.fn(), isPending: false }),
}));
// The menu's items rendered flat: Radix's menu does not open under jsdom.
jest.mock("@/components/ui/RowActionsMenu", () => ({
  RowActionsMenu: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  RowAction: ({ children, onClick }: { children: React.ReactNode; onClick: () => void }) => (
    <button type="button" onClick={onClick}>{children}</button>
  ),
}));
jest.mock("../modals/ArchiveOfficeModal", () => ({
  ArchiveOfficeModal: ({
    errorMessage,
    onConfirmAction,
  }: {
    errorMessage?: string | null;
    onConfirmAction: (strategy: "KEEP") => void;
  }) => (
    <div data-test="archive-modal">
      {errorMessage && <span data-test="archive-error">{errorMessage}</span>}
      <button type="button" onClick={() => onConfirmAction("KEEP")}>confirm archive</button>
    </div>
  ),
}));
jest.mock("@/components/auth/PermissionGate", () => ({
  PermissionGate: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

// A stand-in for the dialog: this test is about which state the screen puts it in, not about the
// form inside it.
jest.mock("../modals/CreateOfficeModal", () => ({
  CreateOfficeModal: ({
    isOpen,
    errorMessage,
    fieldErrors,
  }: {
    isOpen: boolean;
    errorMessage?: string | null;
    fieldErrors?: Record<string, string> | null;
  }) =>
    isOpen ? (
      <div data-test="create-modal">
        {errorMessage && <span data-test="modal-error">{errorMessage}</span>}
        {fieldErrors && <span data-test="modal-field-errors">{JSON.stringify(fieldErrors)}</span>}
      </div>
    ) : null,
}));

const mockAction = (data?: unknown) =>
  (useCreateOfficeAction as jest.Mock).mockReturnValue({
    mutate: jest.fn(),
    reset: jest.fn(),
    isPending: false,
    data,
  });

const renderScreen = () =>
  render(<OfficeComponent initialOffices={[]} isLoading={false}/>);

const openCreate = () =>
  // The toolbar's button; the empty list offers the same action again under its illustration.
  fireEvent.click(screen.getAllByRole("button", { name: /^add office$/i })[0]);

/**
 * A server action answers 200 whether it worked or not — only the envelope says no, so a refused create must keep
 * the dialog open and show the reason.
 */
describe("OfficeComponent — a refused create", () => {
  beforeEach(() => jest.clearAllMocks());

  it("keeps the dialog open and hands it the reason", () => {
    mockAction();
    const { rerender } = renderScreen();

    openCreate();
    expect(screen.getByTestId("create-modal")).toBeInTheDocument();

    mockAction({
      status: ActionStatus.ERROR,
      errorMessage: "Some of the details are not valid.",
      fieldErrors: { building: "must not be blank" },
    });
    rerender(<OfficeComponent initialOffices={[]} isLoading={false}/>);

    expect(screen.getByTestId("create-modal")).toBeInTheDocument();
    expect(screen.getByTestId("modal-error")).toHaveTextContent(
      "Some of the details are not valid."
    );
    expect(screen.getByTestId("modal-field-errors")).toHaveTextContent("must not be blank");
  });

  it("closes the dialog once the create succeeds", () => {
    mockAction();
    const { rerender } = renderScreen();

    openCreate();
    expect(screen.getByTestId("create-modal")).toBeInTheDocument();

    mockAction({ status: ActionStatus.SUCCESS, data: { id: "o1" } });
    rerender(<OfficeComponent initialOffices={[]} isLoading={false}/>);

    expect(screen.queryByTestId("create-modal")).not.toBeInTheDocument();
  });
});

/** A refused archive is the dialog's to say, like a refused create: closing it into a card loses which office it was. */
describe("OfficeComponent — a refused archive", () => {
  const office = { id: "o1", name: "Remote", isSystem: false, archived: false, country: "DE" };

  it("keeps the dialog open and shows the reason inside it", () => {
    mockAction();
    mockArchive = {
      mutate: jest.fn((_input, options: { onSuccess: (r: unknown) => void }) =>
        options.onSuccess({ status: ActionStatus.ERROR, errorMessage: "This office is in use." })),
      reset: jest.fn(),
      isPending: false,
    };
    const { rerender } = render(<OfficeComponent initialOffices={[office]} isLoading={false}/>);

    fireEvent.click(screen.getByRole("button", { name: /^archive$/i }));
    fireEvent.click(screen.getByRole("button", { name: "confirm archive" }));

    mockArchive = { ...mockArchive, data: { status: ActionStatus.ERROR, errorMessage: "This office is in use." } };
    rerender(<OfficeComponent initialOffices={[office]} isLoading={false}/>);

    expect(screen.getByTestId("archive-modal")).toBeInTheDocument();
    expect(screen.getByTestId("archive-error")).toHaveTextContent("This office is in use.");
  });
});
