import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { hashKey, partialMatchKey, QueryClient, QueryClientProvider, type QueryKey } from "@tanstack/react-query";
import { SWRConfig } from "swr";
import type { DocumentDTO, DocumentFolderDTO } from "@/api/modules/documents/dto";
import type { EnvelopeDTO } from "@/api/modules/signing/dto";
import { partialMock } from "@/test/types";
import { PersonalDocumentsContainer } from "./PersonalDocumentsContainer";

const OWNER = "ann";
const FILE = partialMock<DocumentDTO>({
  id: "d1", name: "Passport.pdf", mimeType: "application/pdf", visibility: "HR_ONLY", folderId: null, createdAt: "2026-11-14T09:40:00Z",
  uploadedBy: "me", sizeBytes: 1, isStarred: false, categoryId: null, expiresOn: null, expiryState: null, signedAt: null,
});
const FOLDER = partialMock<DocumentFolderDTO>({ id: "f1", name: "Papers", icon: null, color: null });
const SENT = partialMock<EnvelopeDTO>({ id: "e1", sourceDocumentId: "d1", signedDocumentId: null, status: "SENT", sentAt: "2026-11-14T09:40:00Z", signers: [] });

const mockReads = jest.fn();
jest.mock("@/components/clients/apiClient", () => ({ internalApiClient: { get: (path: string) => mockReads(path) } }));
jest.mock("next/navigation", () => ({ useRouter: () => ({ replace: jest.fn() }), useSearchParams: () => new URLSearchParams() }));
jest.mock("@/components/providers/AppDataProvider", () => ({ useAppDataContext: () => ({ internalApiClient: { get: (path: string) => mockReads(path) } }) }));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({ useCurrentUser: () => ({ userId: "me" }) }));
jest.mock("../../hooks/useDocumentRights", () => ({
  useDocumentRights: () => ({ isOwnSpace: false, canEdit: true, canAddFolders: true, managesFiles: true, asksOwner: true, changesVisibility: true }),
}));
jest.mock("@/components/hooks/useHiddenColumns", () => ({ useHiddenColumns: () => ({ hidden: [], setHidden: jest.fn() }) }));
jest.mock("@/components/modules/demo", () => ({ useIsDemo: () => false }));
jest.mock("@/components/modules/assistant", () => ({ useAskAboutSelection: () => undefined }));
const mockMyTasks = jest.fn();
jest.mock("@/components/modules/lifecycle/hooks/useLifecycleQueries", () => ({ useMyTasks: () => mockMyTasks() }));

const mockDone = () => Promise.resolve({ status: "SUCCESS" });
jest.mock("../../actions/document/batchDocumentsAction", () => ({ batchDocumentsAction: () => mockDone() }));
jest.mock("../../actions/document/changeDocumentVisibilityAction", () => ({ changeDocumentVisibilityAction: () => mockDone() }));
jest.mock("../../actions/document/deletePersonalDocumentAction", () => ({ deletePersonalDocumentAction: () => mockDone() }));
jest.mock("../../actions/document/trashActions", () => ({ restoreDocumentAction: () => mockDone(), purgeDocumentAction: () => mockDone() }));
jest.mock("../../actions/document/renameDocumentAction", () => ({ renameDocumentAction: () => mockDone() }));
jest.mock("../../actions/document/uploadPersonalDocumentAction", () => ({ uploadPersonalDocumentAction: () => mockDone() }));
jest.mock("../../actions/documentsFolder/updateFolderLookAction", () => ({ updateFolderLookAction: () => mockDone() }));
const mockToast: { undo: () => Promise<void> } = { undo: async () => undefined };
jest.mock("@/lib/feedback/undoToast", () => ({ showUndoToast: ({ onUndo }: { onUndo: () => Promise<void> }) => { mockToast.undo = onUndo; } }));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn(), showError: jest.fn(), showActionError: jest.fn() }));

// The windows and the table have tests of their own; here each only offers what the container does with its answer.
type Row = (document: DocumentDTO, ...rest: string[]) => void;
jest.mock("../PersonalDocumentsFilesTable/PersonalDocumentsFilesTable", () => ({
  DOCUMENT_COLUMNS: [], DOCUMENT_COLUMNS_HIDDEN_BY_DEFAULT: [],
  PersonalDocumentsFilesTable: (p: Record<string, Row> & { documents: DocumentDTO[]; onToggleSelected: (id: string) => void }) => {
    const button = (name: string, press: Row | undefined, ...rest: string[]) =>
      press && <button type="button" onClick={() => press(p.documents[0], ...rest)}>{name}</button>;
    return (
      <div>
        {p.documents.map((d) => <span key={d.id}>{d.name}</span>)}
        {button("star file", p.onToggleStar)}
        {button("delete file", p.onDelete)}
        {button("rename file", p.onRename)}
        {button("show file", p.onChangeVisibility, "VISIBLE_TO_EMPLOYEE")}
        {button("date file", p.onEditExpiry)}
        {button("send file", p.onSendForSignature)}
        {button("open signing", p.onOpenSigning)}
        {button("ask for a new one", p.onRequestNew)}
        <button type="button" onClick={() => p.onToggleSelected(p.documents[0].id)}>pick file</button>
      </div>
    );
  },
}));
jest.mock("../modals/RenameDocumentModal", () => ({
  RenameDocumentModal: (p: { isOpen: boolean; onConfirmAction: (name: string) => void }) =>
    p.isOpen ? <button type="button" onClick={() => p.onConfirmAction("New.pdf")}>confirm rename</button> : null,
}));
jest.mock("../modals/UploadDocumentModal", () => ({
  UploadDocumentModal: (p: { isOpen: boolean; onConfirmAction: (values: unknown, current: () => unknown) => void }) => {
    const values = { files: [new File(["x"], "a.pdf")], visibility: "HR_ONLY" };
    return p.isOpen ? <button type="button" onClick={() => p.onConfirmAction(values, () => values)}>confirm upload</button> : null;
  },
}));
jest.mock("../modals/FolderLookDialog", () => ({
  FolderLookDialog: (p: { folder?: DocumentFolderDTO; onSavedAction: () => void }) =>
    <button type="button" onClick={p.onSavedAction}>{p.folder ? `save ${p.folder.name}` : "create folder"}</button>,
}));
jest.mock("../PersonalDocumentsFoldersSection/PersonalDocumentsFoldersSection", () => ({
  PersonalDocumentsFoldersSection: (p: { folders: DocumentFolderDTO[]; onChangeLook: (f: DocumentFolderDTO) => void; onUploadHere: (f: DocumentFolderDTO) => void }) => (
    <>
      <button type="button" onClick={() => p.onChangeLook(p.folders[0])}>look of folder</button>
      <button type="button" onClick={() => p.onUploadHere(p.folders[0])}>upload here</button>
    </>
  ),
}));
jest.mock("../modals/PreviewDocumentModal", () => ({ PreviewDocumentModal: () => null }));
jest.mock("@/components/modules/documents/components/RequestBox", () => ({
  isDocumentRequest: () => true,
  RequestBoxes: (p: { onUploadedAction: () => void }) => <button type="button" onClick={p.onUploadedAction}>upload what was asked</button>,
}));
jest.mock("@/components/modules/documents/components/ExpiryPieces", () => ({
  EditExpiryDialog: (p: { onSavedAction: () => void }) => <button type="button" onClick={p.onSavedAction}>save date</button>,
}));
jest.mock("@/components/modules/signing/components/SendForSignatureDialog", () => ({
  stepsFrom: () => [],
  SendForSignatureDialog: (p: { initialTitle?: string; onSentAction: () => void }) =>
    <button type="button" onClick={p.onSentAction}>{p.initialTitle ? "send again now" : "send now"}</button>,
}));
jest.mock("@/components/modules/signing/components/SigningPanel", () => ({
  CancelSigningButton: () => null,
  SigningPanel: (p: { onChangedAction: () => void; onSendAgainAction: () => void }) => (
    <>
      <button type="button" onClick={p.onChangedAction}>cancel signing</button>
      <button type="button" onClick={p.onSendAgainAction}>send again</button>
    </>
  ),
}));
jest.mock("@/components/modules/documents/components/RequestDocumentsDialog", () => ({ RequestDocumentsDialog: () => <p>ask for the new one</p> }));
jest.mock("@/components/modules/documents/components/RequestDocumentsWindow", () => ({ RequestDocumentsWindow: () => <p>ask for documents</p> }));

const FILES: QueryKey[] = [["PERSONAL_DOCUMENTS_QUERY_KEY", OWNER, null], ["DOCUMENTS_TRASH", OWNER], ["SIGNING", "SECTION", "COUNTS"], ["SIGNING", "SECTION", "EXPIRING"]];
/** The same without the trash. */
const LISTS = FILES.filter(([root]) => root !== "DOCUMENTS_TRASH");
const SIGNINGS: QueryKey[] = [["SIGNING", "PERSON", OWNER], ["SIGNING", "SECTION", "SIGNINGS"], ["SIGNING", "HISTORY", "d1"]];
/** Tasks, the process they stand in, what waits on the reader, the inbox and its count. */
const ASKED: QueryKey[] = [["MY_TASKS", false], ["MY_TASKS", "MY_PROCESS"], ["LIFECYCLE_PROCESSES", false, "ALL"], ["LIFECYCLE_PROCESS", "p"],
  ["notifications", "waiting"], ["notifications", "summary"], ["notifications", "unread-count"]];
const ELSEWHERE: QueryKey[] = [["SALARY"], ["USER_FIELDS"], ["attendance"], ["PERSONAL_DOCUMENTS_OTHER"]];

const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
const refreshed = jest.spyOn(client, "invalidateQueries");
const isRefreshed = (key: QueryKey) =>
  refreshed.mock.calls.some(([filter]) => !filter?.queryKey || partialMatchKey(key, filter.queryKey));

const refreshes = async (keys: QueryKey[]) => {
  await waitFor(() => expect(keys.filter((key) => !isRefreshed(key)).map(hashKey)).toEqual([]));
  expect(ELSEWHERE.filter(isRefreshed).map(hashKey)).toEqual([]);
};
const press = async (name: string) => {
  const button = await screen.findByRole("button", { name });
  await act(async () => void fireEvent.click(button));
};
const personReads = () => mockReads.mock.calls.filter(([path]) => path === `/users/${OWNER}`).length;

const open = async () => {
  render(
    <QueryClientProvider client={client}>
      <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
        <PersonalDocumentsContainer userId={OWNER} />
      </SWRConfig>
    </QueryClientProvider>,
  );
  await screen.findByText("Passport.pdf");
  await waitFor(() => expect(personReads()).toBe(1));
  refreshed.mockClear();
};

beforeEach(() => {
  client.clear();
  mockMyTasks.mockReturnValue({ data: [], refetch: jest.fn() });
  mockReads.mockReset().mockImplementation(async (path: string) => {
    if (path.includes("/folders/")) return { folders: [FOLDER], documents: [FILE], parentId: null };
    if (path.startsWith("/signing/person")) return [SENT];
    if (path === `/users/${OWNER}`) return { id: OWNER, firstName: "Ann", lastName: "Lee" };
    return [];
  });
});

describe("what an action on a person's files reads again", () => {
  it("a rename: the file wherever it is named, the profile's fields too", async () => {
    await open();
    await press("rename file");
    await press("confirm rename");
    await refreshes(FILES);
    await waitFor(() => expect(personReads()).toBe(2));
    expect(screen.queryByRole("button", { name: "confirm rename" })).not.toBeInTheDocument();
  });

  it("who can see it: the file's lists, its signings and the profile's fields", async () => {
    await open();
    await press("show file");
    await refreshes([...FILES, ...SIGNINGS]);
    await waitFor(() => expect(personReads()).toBe(2));
  });

  it("a delete and its Undo: the lists, the trash and what people are asked to do", async () => {
    await open();
    await press("delete file");
    await refreshes([...FILES, ...SIGNINGS, ...ASKED]);
    refreshed.mockClear();
    await act(() => mockToast.undo());
    await refreshes([...FILES, ...SIGNINGS, ...ASKED]);
    await waitFor(() => expect(personReads()).toBe(3));
  });

  it("several files deleted together, and their Undo, the same", async () => {
    await open();
    await press("pick file");
    await press("Move to trash");
    await refreshes([...FILES, ...SIGNINGS, ...ASKED]);
    refreshed.mockClear();
    await act(() => mockToast.undo());
    await refreshes([...FILES, ...SIGNINGS, ...ASKED]);
  });

  it("several files starred: only where files are listed", async () => {
    await open();
    await press("pick file");
    await press("Star");
    await refreshes(LISTS);
    expect(ASKED.filter(isRefreshed)).toEqual([]);
    expect(personReads()).toBe(1);
  });

  it("a new date: the file's lists and the expiring ones", async () => {
    await open();
    await press("date file");
    await press("save date");
    await refreshes(LISTS);
    expect(ASKED.filter(isRefreshed)).toEqual([]);
    expect(screen.queryByRole("button", { name: "save date" })).not.toBeInTheDocument();
  });

  it("a folder's look: this person's documents alone", async () => {
    await open();
    await press("look of folder");
    await press("save Papers");
    await refreshes([["PERSONAL_DOCUMENTS_QUERY_KEY", OWNER, null]]);
    expect([...SIGNINGS, ...ASKED].filter(isRefreshed)).toEqual([]);
  });

  it("an upload: it may close a task that waits for the file", async () => {
    await open();
    await press("upload here");
    await press("confirm upload");
    await refreshes([...FILES, ...ASKED]);
    await waitFor(() => expect(screen.queryByRole("button", { name: "confirm upload" })).not.toBeInTheDocument());
  });

  it("an upload into a request", async () => {
    mockMyTasks.mockReturnValue({ data: [{ id: "t", subject: { id: OWNER } }], refetch: jest.fn() });
    await open();
    await press("upload what was asked");
    await refreshes([...FILES, ...SIGNINGS, ...ASKED]);
  });

  it("a file sent for signature and a signing taken back", async () => {
    await open();
    await press("send file");
    await press("send now");
    await refreshes([...SIGNINGS, ...ASKED]);
    refreshed.mockClear();
    await press("open signing");
    await press("cancel signing");
    await refreshes([...SIGNINGS, ...ASKED]);
  });
});

it("asks for one file's new copy from its row, and for documents in general from the toolbar", async () => {
  await open();
  await press("ask for a new one");
  expect(screen.getByText("ask for the new one")).toBeInTheDocument();
  expect(screen.queryByText("ask for documents")).not.toBeInTheDocument();
  await press("Request");
  expect(screen.getByText("ask for documents")).toBeInTheDocument();
  expect(screen.queryByText("ask for the new one")).not.toBeInTheDocument();
});

it("offers a template to somebody who has no documents yet", async () => {
  mockReads.mockImplementation(async (path: string) => {
    if (path.includes("/folders/")) return { folders: [], documents: [], parentId: null };
    if (path.startsWith("/documents/templates")) return [{ id: "t", name: "Contract", archivedAt: null, currentVersion: 1, published: { number: 1 } }];
    if (path === `/users/${OWNER}`) return { id: OWNER, firstName: "Ann", lastName: "Lee" };
    return [];
  });
  render(
    <QueryClientProvider client={client}>
      <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
        <PersonalDocumentsContainer userId={OWNER} />
      </SWRConfig>
    </QueryClientProvider>,
  );
  expect(await screen.findByRole("button", { name: "Make from a template" })).toBeInTheDocument();
});

it("sending again closes the signing and opens the send window with what was sent", async () => {
  mockReads.mockImplementation(async (path: string) => {
    if (path.includes("/folders/")) return { folders: [], documents: [FILE], parentId: null };
    if (path.startsWith("/signing/person")) return [{ ...SENT, status: "DECLINED", title: "Contract" }];
    return path === `/users/${OWNER}` ? { id: OWNER, firstName: "Ann", lastName: "Lee" } : [];
  });
  await open();
  await press("open signing");
  await press("send again");
  expect(screen.getByRole("button", { name: "send again now" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "cancel signing" })).not.toBeInTheDocument();
});
