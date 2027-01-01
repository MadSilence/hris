import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { DocumentDTO, DocumentTrashRowDTO } from "@/api/modules/documents/dto";
import { ActionStatus } from "@/components/models/ActionStatus";
import { ForbiddenError } from "@/lib/errors/exceptions";
import { partialMock } from "@/test/types";
import { showSuccess } from "@/lib/errors/errorToast";
import { restoreDocumentAction } from "../../actions/document/trashActions";
import { batchDocumentsAction } from "../../actions/document/batchDocumentsAction";
import { DocumentTrash } from "./DocumentTrash";
import { PersonalDocumentsTrash } from "./PersonalDocumentsTrash";

const row = (id: string, name: string, uploadedBy: string, over: Partial<DocumentTrashRowDTO> = {}) =>
  partialMock<DocumentTrashRowDTO>({
    document: partialMock<DocumentDTO>({
      id, name, uploadedBy, mimeType: "application/pdf", createdAt: "2026-11-01T10:00:00Z", deletedAt: "2026-12-01T10:00:00Z",
    }),
    personId: "u1", personName: "Ann Lee", personAvatarUrl: null, folderName: null, folderIcon: null, daysLeft: 8,
    ...over,
  });
const mockRows = [row("d1", "Contract.pdf", "hr", { folderName: "Contracts", daysLeft: 1 }), row("d2", "Passport.pdf", "me")];
const of = (rows: DocumentTrashRowDTO[]) => ({ rows, total: rows.length, retentionDays: 30 });

jest.mock("@/components/providers/AppDataProvider", () => ({
  useAppDataContext: () => ({ internalApiClient: { get: () => Promise.resolve({ rows: mockRows, total: 2, retentionDays: 30 }) } }),
}));
jest.mock("@/lib/errors/errorToast", () => ({ ...jest.requireActual<object>("@/lib/errors/errorToast"), showSuccess: jest.fn() }));
jest.mock("@/components/providers/AssistantContext", () => ({ useAskAboutSelection: () => undefined }));
jest.mock("@/components/ui/PersonAvatar", () => ({ PersonAvatar: () => null }));
jest.mock("@/components/ui/PersonName", () => ({ PersonName: ({ name }: { name: string }) => <span>{name}</span> }));
jest.mock("@/components/auth/AccessDenied", () => ({ AccessDenied: ({ compact }: { compact: boolean }) => <p>{compact ? "no part" : "no page"}</p> }));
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
    <PersonalDocumentsTrash userId="u1" canRestore={all} canPurge={all} onBackAction={jest.fn()} {...props} />
  </QueryClientProvider>
);

const back = jest.fn();
const company = (trash: Partial<React.ComponentProps<typeof DocumentTrash>["trash"]>) => render(
  <QueryClientProvider client={new QueryClient()}>
    <DocumentTrash
      people
      toolbar={<input aria-label="search" />}
      trash={{ data: undefined, isLoading: false, error: null, refetch: jest.fn(), ...trash }}
      onChangedAction={jest.fn()}
      onBackAction={back}
    />
  </QueryClientProvider>,
);

beforeEach(() => jest.clearAllMocks());

describe("a person's trash", () => {
  it("says where each file was and how long it has left, and nothing about whose it is", async () => {
    render(ui(new QueryClient()));
    const first = (await screen.findByText(/Contract\b/)).closest("tr") as HTMLElement;
    expect(first).toHaveTextContent("Contracts");
    expect(first).toHaveTextContent("1 day");
    expect(screen.getByText("8 days")).toBeInTheDocument();
    expect(screen.getByText("Deleted files stay here for 30 days, then they’re gone")).toBeInTheDocument();
    expect(screen.queryByRole("columnheader", { name: "Person" })).not.toBeInTheDocument();
  });

  it("erases only the picked files the search still shows, which is what the window counts", async () => {
    (batchDocumentsAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS });
    const client = new QueryClient();
    const { rerender } = render(ui(client));
    fireEvent.click(await screen.findByRole("checkbox", { name: "Select Contract.pdf" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Select Passport.pdf" }));
    rerender(ui(client, { search: "passport" }));

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    const question = screen.getByRole("alertdialog", { name: "Delete 1 file?" });
    expect(question).toHaveTextContent("It’s deleted and can’t be undone");
    fireEvent.click(within(question).getByRole("button", { name: "Delete" }));

    await waitFor(() => expect(batchDocumentsAction).toHaveBeenCalledWith({ operation: "purge", ids: ["d2"] }));
    await waitFor(() => expect(showSuccess).toHaveBeenCalledWith("Passport.pdf deleted"));
  });

  it("says which file came back, and how many", async () => {
    (restoreDocumentAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS });
    (batchDocumentsAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS });
    render(ui(new QueryClient()));
    fireEvent.click((await screen.findAllByRole("button", { name: "Restore" }))[0]);
    await waitFor(() => expect(showSuccess).toHaveBeenCalledWith("Contract.pdf restored"));

    fireEvent.click(screen.getByRole("checkbox", { name: "Select all" }));
    fireEvent.click(within(screen.getByRole("region")).getByRole("button", { name: "Restore" }));
    await waitFor(() => expect(showSuccess).toHaveBeenCalledWith("2 files restored"));
  });

  it("keeps the window open with the reason when erasing several is refused", async () => {
    (batchDocumentsAction as jest.Mock).mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "One is out for signature." });
    render(ui(new QueryClient()));
    fireEvent.click(await screen.findByRole("checkbox", { name: "Select Contract.pdf" }));

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    fireEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Delete" }));

    expect(await within(screen.getByRole("alertdialog")).findByText("One is out for signature.")).toBeInTheDocument();
  });

  it("offers Restore and Delete only for the files that are the reader's to change", async () => {
    render(ui(new QueryClient(), { canRestore: mine, canPurge: mine }));

    const theirs = (await screen.findByText(/Contract\b/)).closest("tr") as HTMLElement;
    const own = screen.getByText(/Passport/).closest("tr") as HTMLElement;
    expect(within(theirs).queryByRole("button")).not.toBeInTheDocument();
    expect(within(own).getByRole("button", { name: "Restore" })).toBeInTheDocument();
  });
});

describe("the company's trash", () => {
  const orphan = row("d3", "Offer.pdf", "hr", { personId: null, personName: null });

  it("gives back only a file that has a profile, and a copy of any other", () => {
    company({ data: of([...mockRows, orphan]) });
    const gone = screen.getByText(/Offer/).closest("tr") as HTMLElement;
    expect(gone).toHaveTextContent("Deleted profile");
    expect(within(gone).queryByRole("button", { name: "Restore" })).not.toBeInTheDocument();
    expect(within(gone).getByRole("link", { name: "Download" })).toHaveAttribute("href", expect.stringContaining("d3"));
    expect(within(screen.getByText(/Passport/).closest("tr") as HTMLElement).queryByRole("link", { name: "Download" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("checkbox", { name: "Select Passport.pdf" }));
    const bar = () => within(screen.getByRole("region"));
    expect(bar().getByRole("button", { name: "Restore" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox", { name: "Select Offer.pdf" }));
    expect(bar().queryByRole("button", { name: "Restore" })).not.toBeInTheDocument();
    expect(bar().getByRole("link", { name: "Download" })).toHaveAttribute("href", "/api/documents/batch/zip?ids=d2&ids=d3");
    fireEvent.click(bar().getByRole("button", { name: "Select all 3" }));
    expect(screen.getByRole("region", { name: "3 selected" })).toBeInTheDocument();
  });

  it("sends a long selection in parts the server takes", async () => {
    (batchDocumentsAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS });
    company({ data: of(Array.from({ length: 201 }, (_, i) => row(`f${i}`, `F${i}.pdf`, "hr"))) });
    fireEvent.click(screen.getByRole("checkbox", { name: "Select all" }));
    expect(within(screen.getByRole("region")).queryByRole("link", { name: "Download" })).not.toBeInTheDocument();
    expect(within(screen.getByRole("region")).getByRole("button", { name: "Download" })).toHaveAttribute("title", "Download up to 100 files at a time");
    fireEvent.click(within(screen.getByRole("region")).getByRole("button", { name: "Restore" }));
    await waitFor(() => expect(showSuccess).toHaveBeenCalledWith("201 files restored"));
    expect((batchDocumentsAction as jest.Mock).mock.calls.map(([c]) => c.ids.length)).toEqual([200, 1]);
  }, 30_000);

  it("offers the way back when nothing is left, with no search", () => {
    company({ data: of([]) });
    expect(screen.getByText("Nothing in the trash")).toBeInTheDocument();
    expect(screen.queryByLabelText("search")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Back to Documents" }));
    expect(back).toHaveBeenCalled();
  });

  it("keeps the head while it loads, says what failed, and refuses the whole page", () => {
    const { unmount } = company({ isLoading: true });
    expect(screen.getByRole("columnheader", { name: "Days left" })).toBeInTheDocument();
    unmount();
    const failed = company({ error: new Error("x") });
    expect(screen.getByText("We couldn’t load the trash")).toBeInTheDocument();
    failed.unmount();
    company({ error: new ForbiddenError() });
    expect(screen.getByText("no page")).toBeInTheDocument();
  });
});
