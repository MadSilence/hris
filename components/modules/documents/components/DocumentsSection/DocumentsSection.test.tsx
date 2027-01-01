import { act, fireEvent, render, screen } from "@testing-library/react";
import type { DocumentRequestRow, EnvelopeDTO, SectionDocumentRow, SectionSigningRow } from "@/api/modules/signing/dto";
import { resetDisplayPreferences, setDisplayPreferences } from "@/lib/date";
import { partialMock } from "@/test/types";
import type { DocumentSendingDTO, SendingNotDelivered } from "@/api/modules/documentSendings/dto";
import { dismissSendingAction } from "@/components/modules/documentSendings/actions";
import { ActionStatus } from "@/components/models/ActionStatus";
import { DocumentsSection } from "./DocumentsSection";

let mockMayAsk = true;
let mockTrashed = 0;
let mockSearch = "";
let mockRows: SectionDocumentRow[] = [];
let mockSignings: SectionSigningRow[] = [];
let mockRequests: DocumentRequestRow[] = [];
let mockSendings: DocumentSendingDTO[] = [];
let mockNotDelivered: SendingNotDelivered[] = [];
const mockSend = jest.fn();
const mockPush = jest.fn();

jest.mock("next/navigation", () => ({
  usePathname: () => "/documents",
  useRouter: () => ({ push: mockPush }),
  useSearchParams: () => new URLSearchParams(mockSearch),
}));
jest.mock("@tanstack/react-query", () => ({
  ...jest.requireActual("@tanstack/react-query"),
  useQueryClient: () => ({ invalidateQueries: jest.fn() }),
}));
jest.mock("@/components/modules/documents/hooks/useDocumentsSection", () => ({
  useSectionCounts: () => ({ data: { all: 1, expiring: 0, signing: 1, requests: 0, mayAsk: mockMayAsk, trash: mockTrashed } }),
  useSectionFacets: () => ({ data: { people: [], categories: [] } }),
  useSectionDocuments: () => ({ data: { pages: [{ rows: mockRows, total: mockRows.length }] } }),
  useSectionSignings: () => ({ data: mockSignings }),
  useSectionRequests: () => ({ data: mockRequests }),
  useSectionExpiring: () => ({ data: [] }),
}));
jest.mock("@/components/modules/signing/hooks/useSigning", () => ({
  useInvalidateSigning: () => jest.fn(),
  useSigningHistory: () => ({ data: [] }),
}));
jest.mock("@/components/modules/documentSendings/hooks", () => ({
  useDocumentSendings: () => ({ data: mockSendings }),
  useNotDelivered: () => ({ data: mockNotDelivered }),
  useWhenSent: () => undefined,
}));
jest.mock("@/components/modules/documentSendings/actions", () => ({ dismissSendingAction: jest.fn() }));
jest.mock("@/components/modules/personalDocuments/hooks/document/useToggleStar", () => ({ useToggleStar: () => jest.fn() }));
jest.mock("@/components/modules/demo", () => ({ useIsDemo: () => false }));
jest.mock("@/components/providers/AssistantContext", () => ({ useAskAboutSelection: () => undefined }));
jest.mock("@/components/ui/PersonAvatar", () => ({ PersonAvatar: () => null }));
jest.mock("@/components/ui/PersonName", () => ({ PersonName: ({ name }: { name: string }) => <span>{name}</span> }));
jest.mock(
  "@/components/modules/personalDocuments/components/modals/PreviewDocumentModal",
  () => ({ PreviewDocumentModal: () => null }),
);
jest.mock("./TrashView", () => ({ TrashView: () => <p>the trash</p> }));
jest.mock("../RequestDocumentsDialog", () => ({ RequestDocumentsDialog: () => null }));
jest.mock("../RequestDocumentsWindow", () => ({ RequestDocumentsWindow: () => null }));
jest.mock("@/components/modules/signing/components/SendForSignatureDialog", () => ({
  stepsFrom: (e: EnvelopeDTO) => e.signers.map((s) => s.name),
  SendForSignatureDialog: (props: unknown) => {
    mockSend(props);
    return null;
  },
}));

const row = (over: Partial<SectionDocumentRow>) => partialMock<SectionDocumentRow>({
  personId: "meryem",
  personName: "Meryem Alaoui",
  mayAsk: true,
  outForSignature: false,
  document: partialMock<SectionDocumentRow["document"]>({
    id: "d1", name: "Contract.pdf", mimeType: "application/pdf", signedAt: null, createdAt: "2026-11-14T09:40:00Z",
  }),
  ...over,
});

const signing = (over: Partial<EnvelopeDTO>, mayAsk = true) => partialMock<SectionSigningRow>({
  personName: "Meryem Alaoui",
  mayAsk,
  envelope: partialMock<EnvelopeDTO>({
    id: "e1", title: "Employment contract", status: "DECLINED", subjectUserId: "meryem", sourceDocumentId: "d1",
    sentAt: "2026-11-14T09:40:00Z", expiresAt: "2026-12-14T09:40:00Z",
    signers: [partialMock<EnvelopeDTO["signers"][number]>({ id: "s1", order: 1, name: "Meryem Alaoui", userId: "meryem", status: "DECLINED" })],
    ...over,
  }),
});

beforeEach(() => {
  mockMayAsk = true;
  mockTrashed = 0;
  mockSearch = "";
  mockRows = [];
  mockSignings = [];
  mockRequests = [];
  mockSendings = [];
  mockNotDelivered = [];
  mockSend.mockClear();
  mockPush.mockClear();
});

it("shows the way to the trash only while something is in it, and the trash without the views", () => {
  const { unmount } = render(<DocumentsSection initialView="all" />);
  expect(screen.queryByRole("button", { name: /Trash/ })).not.toBeInTheDocument();
  unmount();

  mockTrashed = 5;
  mockMayAsk = false;
  const list = render(<DocumentsSection initialView="all" />);
  fireEvent.click(screen.getByRole("button", { name: "Trash 5" }));
  expect(mockPush).toHaveBeenCalledWith("/documents?view=trash", expect.anything());
  list.unmount();

  mockSearch = "view=trash";
  render(<DocumentsSection initialView="trash" />);
  expect(screen.getByText("the trash")).toBeInTheDocument();
  expect(screen.queryByText("All documents")).not.toBeInTheDocument();
});

it("offers Request only to a reader who may ask somebody", () => {
  const { unmount } = render(<DocumentsSection initialView="all" />);
  expect(screen.getByRole("button", { name: "Request" })).toBeInTheDocument();
  unmount();

  mockMayAsk = false;
  render(<DocumentsSection initialView="requests" />);
  expect(screen.queryByRole("button", { name: "Request" })).not.toBeInTheDocument();
});

it("offers a file's Send menu only for a person the reader may ask, and not while the file is out", () => {
  mockRows = [row({})];
  const { unmount } = render(<DocumentsSection initialView="all" />);
  const label = screen.getAllByRole("button").map((b) => b.getAttribute("aria-label")).find((l) => /actions/i.test(l ?? ""));
  expect(label).toBeTruthy();
  unmount();

  for (const over of [{ mayAsk: false }, { outForSignature: true }]) {
    mockRows = [row(over)];
    const { unmount: next } = render(<DocumentsSection initialView="all" />);
    expect(screen.getByText("Meryem Alaoui")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: label! })).not.toBeInTheDocument();
    next();
  }
});

it("offers to ask for a new copy of an expiring file, and nothing on a file that is neither signed nor renewed", () => {
  const picture = (expiryState: "EXPIRING" | null) =>
    row({ document: partialMock<SectionDocumentRow["document"]>({ id: "d2", name: "Visa.png", mimeType: "image/png", signedAt: null, expiryState, createdAt: "2026-11-14T09:40:00Z" }) });
  mockRows = [picture("EXPIRING")];
  const { unmount } = render(<DocumentsSection initialView="all" />);
  expect(screen.getByRole("button", { name: /actions/i })).toBeInTheDocument();
  unmount();

  mockRows = [picture(null)];
  render(<DocumentsSection initialView="all" />);
  expect(screen.queryByRole("button", { name: /actions/i })).not.toBeInTheDocument();
});

it("Send again opens the send window with the same signers", () => {
  mockSignings = [signing({})];
  render(<DocumentsSection initialView="signing" />);
  fireEvent.click(screen.getByText("Meryem Alaoui"));
  fireEvent.click(screen.getByRole("button", { name: "Send again" }));
  expect(mockSend).toHaveBeenLastCalledWith(expect.objectContaining({
    documentId: "d1", person: { id: "meryem", name: "Meryem Alaoui" }, initialSteps: ["Meryem Alaoui"], initialTitle: "Employment contract",
  }));
});

it("a reader who may not send reads the signing without its actions", () => {
  mockSignings = [signing({ status: "SENT" }, false)];
  render(<DocumentsSection initialView="signing" />);
  fireEvent.click(screen.getAllByText("Meryem Alaoui")[0]);
  expect(screen.getByRole("dialog")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /remind/i })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /cancel/i })).not.toBeInTheDocument();
});

it("counts the days to a due date from the reader's today, not the browser's", () => {
  jest.useFakeTimers({ now: new Date("2026-12-28T10:30:00Z") });
  setDisplayPreferences({ timeZone: "Pacific/Kiritimati" });
  try {
    mockRequests = [partialMock<DocumentRequestRow>({ taskId: "t", title: "Passport", personId: "meryem", personName: "Meryem Alaoui", dueDate: "2026-12-30", status: "WAITING" })];
    render(<DocumentsSection initialView="requests" />);
    expect(screen.getByText("in 1 day")).toBeInTheDocument();
  } finally {
    resetDisplayPreferences();
    jest.useRealTimers();
  }
});

const sending = (over: Partial<DocumentSendingDTO>) => partialMock<DocumentSendingDTO>({
  id: "s1", title: "Company car policy", status: "SENT", to: "EVERYONE", person: null, toLabel: null, expiresAt: "2027-01-29T10:00:00Z",
  total: 245, done: 245, reached: 242, signed: 12, waiting: 230, skipped: 3, ...over,
});

it("offers Send for signature on every view, only to a reader who may ask somebody", () => {
  for (const view of ["all", "expiring", "signing", "requests"] as const) {
    mockSignings = [signing({})];
    const { unmount } = render(<DocumentsSection initialView={view} />);
    expect(screen.getByRole("button", { name: "Send for signature" })).toBeInTheDocument();
    unmount();
  }
  mockMayAsk = false;
  render(<DocumentsSection initialView="all" />);
  expect(screen.queryByRole("button", { name: "Send for signature" })).not.toBeInTheDocument();
});

it("shows a sending on its way as one row with its progress", () => {
  mockSendings = [sending({ status: "SENDING", done: 122, skipped: 1 })];
  render(<DocumentsSection initialView="signing" />);
  expect(screen.getByRole("progressbar", { name: "122 of 245 sent" })).toHaveAttribute("aria-valuenow", "122");
  expect(screen.getByText("Sending…")).toBeInTheDocument();
  expect(screen.queryByText(/didn’t get it/)).not.toBeInTheDocument();
});

it("shows a sent one with how many signed, and who was left out", () => {
  mockSendings = [sending({})];
  render(<DocumentsSection initialView="signing" />);
  expect(screen.getByText("Everyone")).toBeInTheDocument();
  expect(screen.getByText("230 people")).toBeInTheDocument();
  expect(screen.getByText("12 of 242 signed")).toBeInTheDocument();
  expect(screen.getByText("3 didn’t get it")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "See who" })).toHaveAttribute("href", "/documents/sendings/s1?left-out=1");
});

it("says on top who did not get a document, except on Out for signature, and can be cleared", async () => {
  jest.mocked(dismissSendingAction).mockResolvedValue({ status: ActionStatus.SUCCESS });
  mockNotDelivered = [{ sendingId: "s1", title: "Company car policy", skipped: 1, total: 245, sentAt: "2026-12-30T10:00:00Z" }];
  const { unmount } = render(<DocumentsSection initialView="signing" />);
  expect(screen.queryByText(/didn’t get Company car policy/)).not.toBeInTheDocument();
  unmount();

  render(<DocumentsSection initialView="requests" />);
  expect(screen.getByText("1 person didn’t get Company car policy")).toBeInTheDocument();
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Clear “Company car policy”" }));
  });
  expect(dismissSendingAction).toHaveBeenCalledWith("s1");
});

it("opens a request by the keyboard, as a click does", () => {
  mockRequests = [partialMock<DocumentRequestRow>({ taskId: "t1", personId: "meryem", personName: "Meryem Alaoui", title: "Passport", status: "WAITING" })];
  const { container } = render(<DocumentsSection initialView="requests" />);
  const row = container.querySelector<HTMLElement>('[data-row="t1"]')!;
  expect(row).toHaveAttribute("tabindex", "0");
  fireEvent.keyDown(row, { key: "Enter" });
  expect(mockPush).toHaveBeenCalledWith("/organization/people/meryem/documents");
});

it("lets the keyboard reach a document out for signature", () => {
  mockSignings = [signing({ status: "SENT" })];
  const { container } = render(<DocumentsSection initialView="signing" />);
  expect(container.querySelector('[data-row="e1"]')).toHaveAttribute("tabindex", "0");
});
