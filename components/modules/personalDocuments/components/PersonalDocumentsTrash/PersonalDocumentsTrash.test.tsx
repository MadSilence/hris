import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { DocumentDTO } from "@/api/modules/documents/dto";
import { ActionStatus } from "@/components/models/ActionStatus";
import { partialMock } from "@/test/types";
import { showSuccess } from "@/lib/errors/errorToast";
import { restoreDocumentAction } from "../../actions/document/trashActions";
import { batchDocumentsAction } from "../../actions/document/batchDocumentsAction";
import { PersonalDocumentsTrash } from "./PersonalDocumentsTrash";

const document = (id: string, name: string, uploadedBy: string) =>
  partialMock<DocumentDTO>({
    id, name, uploadedBy, mimeType: "application/pdf", folderId: null,
    createdAt: "2026-11-01T10:00:00Z", deletedAt: "2026-12-01T10:00:00Z",
  });
const mockDocuments = [document("d1", "Contract.pdf", "hr"), document("d2", "Passport.pdf", "me")];

jest.mock("@/components/providers/AppDataProvider", () => ({
  useAppDataContext: () => ({ internalApiClient: { get: () => Promise.resolve(mockDocuments) } }),
}));
jest.mock("@/lib/errors/errorToast", () => ({ ...jest.requireActual<object>("@/lib/errors/errorToast"), showSuccess: jest.fn() }));
jest.mock("@/components/modules/assistant", () => ({ useAskAboutSelection: () => undefined }));
jest.mock(
  "@/components/modules/personalDocuments/actions/document/batchDocumentsAction",
  () => ({ batchDocumentsAction: jest.fn() }),
);
jest.mock(
  "@/components/modules/personalDocuments/actions/document/trashActions",
  () => ({ restoreDocumentAction: jest.fn(), purgeDocumentAction: jest.fn() }),
);

const all = () => true;
const mine = (d: DocumentDTO) => d.uploadedBy === "me";
const ui = (client: QueryClient, props: Partial<React.ComponentProps<typeof PersonalDocumentsTrash>> = {}) => (
  <QueryClientProvider client={client}>
    <PersonalDocumentsTrash userId="u1" canRestore={all} canPurge={all} {...props} />
  </QueryClientProvider>
);

describe("PersonalDocumentsTrash", () => {
  it("erases only the picked files the search still shows, which is what the dialog counts", async () => {
    (batchDocumentsAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS });
    const client = new QueryClient();
    const { rerender } = render(ui(client));
    fireEvent.click(await screen.findByRole("checkbox", { name: /select all/i }));
    rerender(ui(client, { search: "passport" }));

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    const question = screen.getByRole("alertdialog", { name: "Delete 1 document?" });
    expect(question).toHaveTextContent("They’re deleted and can’t be undone");
    fireEvent.click(within(question).getByRole("button", { name: "Delete" }));

    await waitFor(() => expect(batchDocumentsAction).toHaveBeenCalledWith({ operation: "purge", ids: ["d2"] }));
    await waitFor(() => expect(showSuccess).toHaveBeenCalledWith("Passport.pdf deleted"));
  });

  it("says which file came back", async () => {
    (restoreDocumentAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS });
    render(ui(new QueryClient()));
    fireEvent.click((await screen.findAllByRole("button", { name: "Restore" }))[0]);
    await waitFor(() => expect(showSuccess).toHaveBeenCalledWith("Contract.pdf restored"));
  });

  it("keeps the dialog open with the reason when erasing several is refused", async () => {
    (batchDocumentsAction as jest.Mock).mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "One is out for signature." });
    render(ui(new QueryClient()));
    fireEvent.click(await screen.findByRole("checkbox", { name: /select all/i }));

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    fireEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: /delete/i }));

    expect(await within(screen.getByRole("alertdialog")).findByText("One is out for signature.")).toBeInTheDocument();
  });

  it("offers Restore and Delete only for the files that are the reader's to change", async () => {
    render(ui(new QueryClient(), { canRestore: mine, canPurge: mine }));

    const theirs = (await screen.findByText(/Contract/)).closest("tr") as HTMLElement;
    const own = screen.getByText(/Passport/).closest("tr") as HTMLElement;
    expect(within(theirs).queryByRole("button")).not.toBeInTheDocument();
    expect(within(own).getByRole("button", { name: "Restore" })).toBeInTheDocument();
  });
});
