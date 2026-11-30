import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { showUndoToast } from "@/lib/feedback/undoToast";

import type { DocumentDTO } from "@/api/modules/documents/dto";
import { ActionStatus } from "@/components/models/ActionStatus";
import { partialMock } from "@/test/types";
import { requestDocumentsAction } from "../actions";
import { RequestDocumentsDialog } from "./RequestDocumentsDialog";

jest.mock("@/lib/feedback/undoToast", () => ({ showUndoToast: jest.fn() }));
jest.mock("../actions", () => ({
  requestDocumentsAction: jest.fn(),
  withdrawRequestsAction: jest.fn(),
}));
jest.mock("@/components/audience/hooks/useSegmentResolve", () => jest.requireActual("@/test/automationSettingsMocks").segmentResolve);
const NAMES: Record<string, { firstName: string; lastName: string }> = {
  "u-reza": { firstName: "Reza", lastName: "Karimi" },
  "u-marta": { firstName: "Marta", lastName: "Nowak" },
};
jest.mock("@/components/hooks/useUser/useUser", () => ({
  useUser: (id: string) => ({ data: id ? { id, ...NAMES[id] } : undefined }),
}));

const requestMock = requestDocumentsAction as jest.MockedFunction<typeof requestDocumentsAction>;

const passport = partialMock<DocumentDTO>({
  id: "d-passport",
  name: "Passport.pdf",
  mimeType: "application/pdf",
  categoryId: "c-id",
  categoryName: "Passport",
  folderId: null,
  expiresOn: null,
  expiryState: null,
  signedAt: null,
});

const renderDialog = () =>
  render(
    <RequestDocumentsDialog
      open
      person={{ id: "u-reza", name: "Reza Karimi" }}
      documents={[]}
      replacing={passport}
      onCloseAction={jest.fn()}
      onSentAction={jest.fn()}
    />,
  );

const whoField = () => screen.getByRole("combobox", { name: "Who should upload it" });
/** The chip inside the field: its name, and its × ("Remove"). */
const chip = () => {
  const box = whoField().parentElement as HTMLElement;
  const remove = within(box).queryByRole("button", { name: "Remove" });
  return { text: remove ? (remove.parentElement?.textContent ?? "") : null, remove };
};

describe("RequestDocumentsDialog — who uploads it (R03, R5)", () => {
  beforeEach(() => {
    requestMock.mockReset();
    requestMock.mockResolvedValue({ status: ActionStatus.SUCCESS, data: { taskIds: ["t1"] } } as Awaited<
      ReturnType<typeof requestDocumentsAction>
    >);
    (showUndoToast as unknown as jest.Mock).mockReset();
  });

  it("starts with the person as a chip and sends no separate uploader", async () => {
    renderDialog();
    expect(chip().text).toContain("Reza Karimi");

    fireEvent.click(screen.getByRole("button", { name: "Send request" }));
    await waitFor(() => expect(requestMock).toHaveBeenCalled());
    expect(requestMock.mock.calls[0][0][0]).toMatchObject({ userIds: ["u-reza"], uploaderId: null });
    expect(showUndoToast).toHaveBeenCalledWith(expect.objectContaining({ message: "Request sent to Reza" }));
  });

  it("opens with The person first, named, then People; typing in the field is the search", () => {
    renderDialog();
    fireEvent.focus(whoField());
    const list = screen.getByRole("listbox");
    const options = within(list).getAllByRole("option");
    expect(options[0]).toHaveTextContent("The person");
    expect(options[0]).toHaveTextContent("Reza Karimi");
    expect(within(list).getByRole("group", { name: "People A–Z" })).toBeInTheDocument();

    fireEvent.change(whoField(), { target: { value: "mar" } });
    expect(within(screen.getByRole("listbox")).queryByRole("option", { name: /The person/ })).not.toBeInTheDocument();
    expect(within(screen.getByRole("listbox")).getByRole("option", { name: /Nowak/ })).toHaveTextContent("Marta Nowak");
  });

  it("picking somebody else replaces the chip and sends them as the uploader", async () => {
    renderDialog();
    fireEvent.focus(whoField());
    fireEvent.click(within(screen.getByRole("listbox")).getByRole("option", { name: /Marta Nowak/ }));
    expect(chip().text).toContain("Marta Nowak");
    expect(chip().text).not.toContain("Reza");

    fireEvent.click(screen.getByRole("button", { name: "Send request" }));
    await waitFor(() => expect(requestMock).toHaveBeenCalled());
    expect(requestMock.mock.calls[0][0][0]).toMatchObject({ uploaderId: "u-marta" });
    expect(showUndoToast).toHaveBeenCalledWith(expect.objectContaining({ message: "Request sent to Marta" }));
  });

  it("removing the chip clears the field, and sending then asks who uploads it", async () => {
    renderDialog();
    fireEvent.click(chip().remove as HTMLElement);
    expect(chip().remove).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Send request" }));
    expect(await screen.findByText("Pick who should upload it.")).toBeInTheDocument();
    expect(requestMock).not.toHaveBeenCalled();

    // "The person" puts them back.
    fireEvent.focus(whoField());
    fireEvent.click(within(screen.getByRole("listbox")).getByRole("option", { name: /The person/ }));
    expect(chip().text).toContain("Reza Karimi");
    expect(screen.queryByText("Pick who should upload it.")).not.toBeInTheDocument();
  });
});
