import { fireEvent, render, screen } from "@testing-library/react";
import type { DocumentRequestRow, EnvelopeDTO, SectionDocumentRow, SectionSigningRow } from "@/api/modules/signing/dto";
import { resetDisplayPreferences, setDisplayPreferences } from "@/lib/date";
import { partialMock } from "@/test/types";
import { DocumentsSection } from "./DocumentsSection";

let mockMayAsk = true;
let mockRows: SectionDocumentRow[] = [];
let mockSignings: SectionSigningRow[] = [];
let mockRequests: DocumentRequestRow[] = [];
const mockSend = jest.fn();

jest.mock("next/navigation", () => ({
  usePathname: () => "/documents",
  useRouter: () => ({ push: jest.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
jest.mock("@tanstack/react-query", () => ({
  ...jest.requireActual("@tanstack/react-query"),
  useQueryClient: () => ({ invalidateQueries: jest.fn() }),
}));
jest.mock("@/components/modules/documents/hooks/useDocumentsSection", () => ({
  useSectionCounts: () => ({ data: { all: 1, expiring: 0, signing: 1, requests: 0, mayAsk: mockMayAsk } }),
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
jest.mock("@/components/modules/demo", () => ({ useIsDemo: () => false }));
jest.mock("@/components/modules/assistant", () => ({ useAskAboutSelection: () => undefined }));
jest.mock("@/components/ui/PersonAvatar", () => ({ PersonAvatar: () => null }));
jest.mock("@/components/ui/PersonName", () => ({ PersonName: ({ name }: { name: string }) => <span>{name}</span> }));
jest.mock(
  "@/components/modules/personalDocuments/components/modals/PreviewDocumentModal",
  () => ({ PreviewDocumentModal: () => null }),
);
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
  mockRows = [];
  mockSignings = [];
  mockRequests = [];
  mockSend.mockClear();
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
