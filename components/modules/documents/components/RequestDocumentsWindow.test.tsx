import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";

import type { DocumentDTO } from "@/api/modules/documents/dto";
import type { RecipientSpec } from "@/models/automations";
import { partialMock } from "@/test/types";
import { RequestDocumentsWindow } from "./RequestDocumentsWindow";

jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: jest.fn() }));
const mockFields = jest.fn();
jest.mock("@/components/modules/signing/hooks/useSigning", () => ({ useInvalidateSigning: () => jest.fn() }));
jest.mock("../hooks/useNoteFields", () => ({ useNoteFields: () => mockFields() }));
// The people field is its own component with its own tests; here it only says who is in it.
jest.mock("@/components/ui/PeoplePicker", () => ({
  PeoplePicker: ({ value, onChange }: { value: RecipientSpec[]; onChange: (v: RecipientSpec[]) => void }) => (
    <div>
      <span data-test="who">{value.map((r) => r.userId).join(",")}</span>
      <button type="button" onClick={() => onChange([...value, { kind: "USER", userId: "u-marta" }])}>add Marta</button>
      <button type="button" onClick={() => onChange([...value, { kind: "USER", userId: "u-tomas" }])}>add Tomas</button>
      <button type="button" onClick={() => onChange([])}>clear</button>
    </div>
  ),
}));
const NAMES: Record<string, { firstName: string; lastName: string; preferredName?: string }> = {
  "u-abby": { firstName: "Abigail", lastName: "Okoro", preferredName: "Abby" },
  "u-reza": { firstName: "Reza", lastName: "Karimi" },
  "u-marta": { firstName: "Marta", lastName: "Nowak" },
};
jest.mock("@/components/hooks/useUser/useUser", () => ({
  useUser: (id: string) => ({ data: id ? { id, ...NAMES[id] } : undefined }),
}));

const doc = (over: Partial<DocumentDTO>) =>
  partialMock<DocumentDTO>({
    mimeType: "application/pdf",
    categoryId: null,
    categoryName: null,
    folderId: null,
    expiresOn: null,
    expiryState: null,
    signedAt: null,
    ...over,
  });
const DOCS: Record<string, DocumentDTO[]> = {
  "u-reza": [
    doc({ id: "d-passport", name: "Passport.pdf", categoryId: "c-id", categoryName: "Passport", expiresOn: "2026-11-26", expiryState: "EXPIRING" }),
    doc({ id: "d-contract", name: "Contract.pdf" }),
  ],
  "u-marta": [doc({ id: "d-visa", name: "Visa.pdf" })],
};
jest.mock(
  "@/components/modules/personalDocuments/hooks/document/useDocumentsContent",
  () => ({ useDocumentsContent: ({ userId }: { userId: string }) => ({ data: userId ? { documents: DOCS[userId] ?? [], folders: [] } : undefined }) }),
);

const hold = jest.mocked(holdWithUndo);
/** What was asked for: the requests inside the one held answer. */
const asked = () => hold.mock.calls[0][0].payload?.requests as Record<string, unknown>[];

const renderWindow = (person: { id: string; name: string } | null = null) =>
  render(<RequestDocumentsWindow person={person} onCloseAction={jest.fn()} onSentAction={jest.fn()} />);

describe("RequestDocumentsWindow", () => {
  beforeEach(() => {
    hold.mockReset().mockResolvedValue(true);
    mockFields.mockReset().mockReturnValue(null);
  });

  it("opened from a person: they are in the field, their flagged file is ticked, the note follows it", async () => {
    renderWindow({ id: "u-reza", name: "Reza Karimi" });
    expect(screen.getByTestId("who")).toHaveTextContent("u-reza");
    expect(screen.getByText("What should Reza upload")).toBeInTheDocument();
    expect(screen.getByLabelText(/^Note/).textContent).toMatch(/^Your passport expires on/);

    fireEvent.click(screen.getByRole("button", { name: "Send request" }));
    await waitFor(() => expect(hold).toHaveBeenCalled());
    expect(asked()).toEqual([
      expect.objectContaining({ userIds: ["u-reza"], title: "Passport", replacesDocumentId: "d-passport" }),
    ]);
    expect(hold).toHaveBeenCalledWith(expect.objectContaining({ message: "Asked Reza for Passport" }));
  });

  it("calls the person by the name they go by", () => {
    renderWindow({ id: "u-abby", name: "Abigail Okoro" });
    expect(screen.getByText("What should Abby upload")).toBeInTheDocument();
  });

  it("with nothing ticked the note is empty, with its placeholder; Something else asks what", async () => {
    renderWindow();
    expect(screen.queryByText(/What should .* upload/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "add Marta" }));
    const note = screen.getByLabelText(/^Note/);
    expect(note).toHaveTextContent(/^$/);
    expect(note).toHaveAttribute("aria-placeholder", "Add anything Marta should know");

    fireEvent.click(screen.getByRole("button", { name: "Send request" }));
    expect(await screen.findByText("Pick a document or say what you need.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("checkbox", { name: "Something else" }));
    fireEvent.change(screen.getByPlaceholderText("What do you need, e.g. Medical certificate"), { target: { value: "Medical certificate" } });
    fireEvent.click(screen.getByRole("button", { name: "Send request" }));
    await waitFor(() => expect(hold).toHaveBeenCalled());
    expect(asked()).toEqual([
      expect.objectContaining({ userIds: ["u-marta"], title: "Medical certificate", note: null }),
    ]);
  });

  it("two or more people: one What should they upload field and Send {n} requests, one payload for all", async () => {
    renderWindow({ id: "u-reza", name: "Reza Karimi" });
    fireEvent.click(screen.getByRole("button", { name: "add Marta" }));
    expect(screen.queryByText("Replace a document")).not.toBeInTheDocument();
    expect(screen.getByText("Each of them gets a task. It closes when they upload the file.")).toBeInTheDocument();
    expect(screen.getByLabelText(/^Note/)).toHaveAttribute("aria-placeholder", "Add anything they should know");

    fireEvent.change(screen.getByLabelText("What should they upload"), { target: { value: "Signed NDA" } });
    fireEvent.click(screen.getByRole("button", { name: "Send 2 requests" }));
    await waitFor(() => expect(hold).toHaveBeenCalled());
    expect(asked()).toEqual([
      expect.objectContaining({ userIds: ["u-reza", "u-marta"], title: "Signed NDA" }),
    ]);
    expect(hold).toHaveBeenCalledWith(expect.objectContaining({ message: "Asked 2 people for Signed NDA" }));
  });

  it("a field one of them lacks keeps the requests back and says who", () => {
    mockFields.mockReturnValue([{ name: "office", visible: true, missingCount: 1, missing: ["Tomas Berg"] }]);
    renderWindow();
    fireEvent.click(screen.getByText("add Marta"));
    fireEvent.click(screen.getByText("add Tomas"));
    fireEvent.change(screen.getByLabelText("What should they upload"), { target: { value: "Visa" } });
    const note = screen.getByLabelText(/^Note/);
    note.textContent = "Bring it to {office}";
    fireEvent.input(note);
    expect(screen.getByText("Remove Office, Tomas Berg doesn’t have one")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Send 2 requests/ }));
    expect(hold).not.toHaveBeenCalled();
  });

  it("asks who should upload it when the field is empty", async () => {
    renderWindow();
    fireEvent.click(screen.getByRole("button", { name: "Send request" }));
    expect(await screen.findByText("Pick who should upload it.")).toBeInTheDocument();
    expect(hold).not.toHaveBeenCalled();
  });
});
