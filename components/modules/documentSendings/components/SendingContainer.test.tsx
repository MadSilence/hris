import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { DocumentSendingDTO, SendingPersonRow } from "@/api/modules/documentSendings/dto";
import { ActionStatus } from "@/components/models/ActionStatus";
import { partialMock } from "@/test/types";
import { cancelSendingAction, remindSendingAction } from "../actions";
import { SendingContainer } from "./SendingContainer";

let mockSending: DocumentSendingDTO;
let mockSearch = "";
const mockReplace = jest.fn();

jest.mock("next/navigation", () => ({
  usePathname: () => "/documents/sendings/s",
  useRouter: () => ({ replace: mockReplace }),
  useSearchParams: () => new URLSearchParams(mockSearch),
}));
jest.mock("@/components/modules/signing/hooks/useSigning", () => ({ useInvalidateSigning: () => jest.fn() }));
jest.mock("@/components/modules/demo", () => ({ useIsDemo: () => false }));
jest.mock("@/components/modules/signing/components/SendForSignatureDialog", () => ({ SendForSignatureDialog: () => null, stepsFrom: () => [] }));
jest.mock("@/components/ui/PersonAvatar", () => ({ PersonAvatar: () => null }));
jest.mock("./PersonCopyWindow", () => ({ PersonCopyWindow: ({ row }: { row: SendingPersonRow }) => <p>Copy of {row.person?.name}</p> }));
jest.mock("./LeftOutWindow", () => ({ LeftOutWindow: () => <p>Left out window</p> }));
jest.mock("@/components/layout/BackLink", () => ({ __esModule: true, default: () => null }));
jest.mock("../actions", () => ({ remindSendingAction: jest.fn(), cancelSendingAction: jest.fn() }));
const row = (id: string, name: string, state: SendingPersonRow["state"], remindable = false) =>
  partialMock<SendingPersonRow>({ id: `r-${id}`, state, envelopeId: `e-${id}`, documentId: `d-${id}`, signedAt: null, remindable, person: { id, name, avatarUrl: null, jobTitle: null, team: null } });
const mockRows = [row("anna", "Anna Smith", "SIGNED"), row("grace", "Grace Kim", "WAITING", true)];
jest.mock("../hooks", () => ({
  useDocumentSending: () => ({ data: mockSending }),
  useWhenSent: () => undefined,
  useSendingRecipients: () => ({ data: { pages: [{ rows: mockRows, total: 2 }] }, fetchNextPage: jest.fn() }),
}));

beforeEach(() => {
  mockSearch = "";
  mockSending = partialMock<DocumentSendingDTO>({
    id: "s", title: "Company car policy", status: "SENT", sentAt: "2026-12-30T10:00:00Z", expiresAt: "2027-01-29T10:00:00Z",
    to: "EVERYONE", person: null, toLabel: null, total: 245, done: 245, reached: 242, signed: 12, waiting: 230, declined: 0, expired: 0,
    skipped: 3, remindable: 230, mayManage: true, noticeOpen: true,
  });
  jest.mocked(remindSendingAction).mockResolvedValue({ status: ActionStatus.SUCCESS, data: { count: 230 } });
  jest.mocked(cancelSendingAction).mockResolvedValue({ status: ActionStatus.SUCCESS });
});

const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

it("counts those it reached, and names who was left out", () => {
  render(<SendingContainer sendingId="s" />);
  expect(screen.getByText("of 242")).toBeInTheDocument();
  expect(screen.getByRole("progressbar", { name: "Signed" })).toHaveAttribute("aria-valuenow", "5");
  expect(screen.getByText("3 people didn’t get it")).toBeInTheDocument();
  press("See who");
  expect(mockReplace).toHaveBeenCalledWith("/documents/sendings/s?left-out=1", { scroll: false });
});

it("opens who was left out from the address", () => {
  mockSearch = "left-out=1";
  render(<SendingContainer sendingId="s" />);
  expect(screen.getByText("Left out window")).toBeInTheDocument();
});

it("reminds everybody who has not signed, then does not offer it again", async () => {
  render(<SendingContainer sendingId="s" />);
  press("Remind 230 people");
  await waitFor(() => expect(screen.queryByRole("button", { name: /Remind/ })).not.toBeInTheDocument());
  expect(remindSendingAction).toHaveBeenCalledWith({ id: "s", userIds: null });
});

it("asks before cancelling, and sends the comment", async () => {
  render(<SendingContainer sendingId="s" />);
  press("Cancel signing");
  expect(cancelSendingAction).not.toHaveBeenCalled();
  expect(screen.getByText(/230 people who haven’t signed can’t sign it any more/)).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText(/Comment/), { target: { value: "wrong version" } });
  press("Cancel signing");
  await waitFor(() => expect(cancelSendingAction).toHaveBeenCalledWith({ id: "s", reason: "wrong version" }));
});

it("opens a person's own copy", () => {
  render(<SendingContainer sendingId="s" />);
  press("Open the document of Grace Kim");
  expect(screen.getByText("Copy of Grace Kim")).toBeInTheDocument();
});

it("offers a reader who may not manage it nothing to do", () => {
  mockSending = { ...mockSending, mayManage: false };
  render(<SendingContainer sendingId="s" />);
  expect(screen.queryByRole("button", { name: /Remind|Cancel signing/ })).not.toBeInTheDocument();
});
