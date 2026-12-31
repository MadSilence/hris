import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { SendingAudiencePreview } from "@/api/modules/documentSendings/dto";
import type { DocumentTemplate, TemplateSigner } from "@/models/documentTemplates";
import { ActionStatus } from "@/components/models/ActionStatus";
import { showSuccess } from "@/lib/errors/errorToast";
import { partialMock } from "@/test/types";
import { createSendingAction } from "../actions";
import { SendToPeopleDialog } from "./SendToPeopleDialog";

let mockTemplates: DocumentTemplate[] = [];
let mockAudience: SendingAudiencePreview | undefined;
const mockInvalidate = jest.fn();

jest.mock("@/components/modules/settings/modules/documentTemplates/hooks/useDocumentTemplates", () => ({ useDocumentTemplates: () => ({ data: mockTemplates }) }));
jest.mock("@/components/modules/signing/hooks/useSigning", () => ({ useInvalidateSigning: () => mockInvalidate }));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn(), showActionError: jest.fn() }));
jest.mock("../actions", () => ({ createSendingAction: jest.fn() }));
jest.mock("../hooks", () => ({ useSendingAudience: () => ({ data: mockAudience, isFetching: false }) }));
jest.mock("./CopyPreview", () => ({ CopyPreview: () => null }));
jest.mock("@/components/modules/forms/send", () => ({
  ...jest.requireActual("@/components/modules/forms/send/sendDraft"),
  SeeWhoList: () => null,
  SendToField: ({ onChange, error }: { onChange: (to: unknown) => void; error: string | null }) => (
    <div>
      <button type="button" onClick={() => onChange({ everyone: true, userIds: [], filters: [] })}>To everyone</button>
      <p>{error}</p>
    </div>
  ),
}));

const PERSON: TemplateSigner = { key: "p", kind: "PERSON", userId: null, label: null, order: 1 };
const template = (id: string, over: Partial<NonNullable<DocumentTemplate["published"]>>, archivedAt: string | null = null) =>
  partialMock<DocumentTemplate>({
    id,
    name: id,
    archivedAt,
    signerNames: { kate: "Kate Taylor" },
    published: { number: 1, at: "2026-12-01T10:00:00Z", byName: null, requiresQes: false, envelopeExpiryDays: 30, signers: [PERSON], ...over },
  });

const open = () => {
  const onCloseAction = jest.fn();
  const onFileInsteadAction = jest.fn();
  render(<SendToPeopleDialog onCloseAction={onCloseAction} onFileInsteadAction={onFileInsteadAction} />);
  return { onCloseAction, onFileInsteadAction };
};
const pick = (name: RegExp) => {
  fireEvent.click(screen.getByRole("combobox", { name: "Document" }));
  fireEvent.click(screen.getByRole("option", { name }));
};
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

beforeEach(() => {
  mockAudience = { count: 245, people: [] };
  mockTemplates = [
    template("Car policy", {}),
    template("Agreement", { signers: [PERSON, { key: "k", kind: "USER", userId: "kate", label: null, order: 2 }] }),
    template("With a guest", { signers: [PERSON, { key: "g", kind: "GUEST", userId: null, order: 2, label: "Landlord" }] }),
    template("Nobody signs", { signers: [] }),
    template("On paper", { requiresQes: true }),
    template("Archived", {}, "2026-12-02T10:00:00Z"),
  ];
  jest.mocked(createSendingAction).mockResolvedValue({ status: ActionStatus.SUCCESS });
});

it("offers only what somebody signs in noddo, each with who signs it", () => {
  open();
  fireEvent.click(screen.getByRole("combobox", { name: "Document" }));
  expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual([
    expect.stringMatching(/^AgreementThe person, then Kate Taylor/),
    expect.stringMatching(/^Car policyThe person/),
    expect.stringMatching(/^With a guestThe person, then someone outside the company/),
  ]);
});

it("says what is missing under the document and under To, and sends nothing", () => {
  open();
  press("Send");
  expect(screen.getByText("Pick a document")).toBeInTheDocument();
  expect(screen.getByText("Add at least one person")).toBeInTheDocument();
  expect(createSendingAction).not.toHaveBeenCalled();
});

it("sends to everybody chosen, closes at once and says it is on its way", async () => {
  const { onCloseAction } = open();
  pick(/Car policy/);
  press("To everyone");
  expect(screen.getByText("The person · 30 days to sign")).toBeInTheDocument();
  press("Send to 245 people");
  await waitFor(() => expect(onCloseAction).toHaveBeenCalled());
  expect(createSendingAction).toHaveBeenCalledWith({
    templateId: "Car policy",
    title: null,
    audience: { everyone: true, userIds: [], filters: [], label: null },
    guests: [],
  });
  expect(showSuccess).toHaveBeenCalledWith("Sending to 245 people…");
  expect(mockInvalidate).toHaveBeenCalled();
});

it("asks for the template's guest once, for every copy", async () => {
  const { onCloseAction } = open();
  pick(/With a guest/);
  press("To everyone");
  press("Send to 245 people");
  expect(screen.getByText("Enter their name")).toBeInTheDocument();
  expect(screen.getByText("Enter their email")).toBeInTheDocument();
  expect(createSendingAction).not.toHaveBeenCalled();

  fireEvent.change(screen.getByLabelText("Landlord: name"), { target: { value: " Mark Lewis " } });
  fireEvent.change(screen.getByLabelText("Landlord: email"), { target: { value: "mark@lewis.test" } });
  press("Send to 245 people");
  await waitFor(() => expect(onCloseAction).toHaveBeenCalled());
  expect(createSendingAction).toHaveBeenCalledWith(
    expect.objectContaining({ guests: [{ key: "g", name: "Mark Lewis", email: "mark@lewis.test" }] }),
  );
});

it("keeps the window and says the refusal", async () => {
  jest.mocked(createSendingAction).mockResolvedValue({ status: ActionStatus.ERROR, code: "D00065", errorMessage: "This template is archived." });
  const { onCloseAction } = open();
  pick(/Car policy/);
  press("To everyone");
  press("Send to 245 people");
  expect(await screen.findByText(/This template is archived/)).toBeInTheDocument();
  expect(onCloseAction).not.toHaveBeenCalled();
});

it("hands over to the picker of files already in Documents", () => {
  const { onFileInsteadAction } = open();
  fireEvent.click(screen.getByRole("combobox", { name: "Document" }));
  press("A file already in Documents");
  expect(onFileInsteadAction).toHaveBeenCalled();
});
