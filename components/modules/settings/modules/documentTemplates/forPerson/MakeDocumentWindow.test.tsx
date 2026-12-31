import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { DocumentTemplate, TemplateField, TemplateReadiness } from "@/models/documentTemplates";
import { MakeDocumentWindow } from "./MakeDocumentWindow";

const get = jest.fn();
const generate = jest.fn();
const send = jest.fn();
const success = jest.fn();

jest.mock("@/components/providers/AppDataProvider", () => ({ useAppDataContext: () => ({ internalApiClient: { get } }) }));
jest.mock("@/components/providers/CompanyDataProvider", () => ({ useCompanyData: () => ({ company: { name: "Acme", companyLogo: null } }) }));
jest.mock("../actions", () => ({ generateDocumentAction: (input: unknown) => generate(input) }));
jest.mock("@/components/modules/signing/actions", () => ({ sendForSignatureAction: (input: unknown) => send(input) }));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: (text: string) => success(text) }));

const template = (id: string, name: string): DocumentTemplate => ({
  id, name, description: null, categoryId: null, fields: [], signers: [], requiresQes: false, envelopeExpiryDays: 30,
  archivedAt: null, archivedByName: null, version: 1, problems: [], draftBody: null, currentVersion: 1, draftAhead: false,
  draftUpdatedAt: null, draftProblems: [], signerNames: {}, blanks: 0, leftOut: [], writing: false,
  published: { number: 1, at: "2026-01-02T10:00:00Z", byName: null, signers: [], requiresQes: false, envelopeExpiryDays: 30 },
});
const field = (key: string, more: Partial<TemplateField> = {}): TemplateField => ({ key, name: null, state: "FILLED", value: "Anna White", fill: null, type: null, options: [], ...more });
const EMPTY = field("field:Badge", { name: "Badge", state: "EMPTY", value: null, fill: "SAVES", type: "TEXT" });
const ANNA = { key: "a", kind: "PERSON" as const, label: "Employee", order: 1, person: { id: "anna", name: "Anna White" } };
const GUEST = { key: "g", kind: "GUEST" as const, label: "Witness", order: 2, person: null };

const ready = (fields: TemplateField[], signers: TemplateReadiness["signers"] = [ANNA]): TemplateReadiness => ({
  version: 1, publishedAt: "2026-01-02T10:00:00Z", fields, signers, requiresQes: false, envelopeExpiryDays: 30, fillIns: [],
  body: JSON.stringify({
    type: "doc",
    content: [
      { type: "paragraph", attrs: { id: "p" }, content: fields.map((f) => ({ type: "field", attrs: { key: f.key } })) },
      ...signers.map((s) => ({ type: "signature", attrs: { id: s.key, signer: s.key } })),
    ],
  }),
});

const onMade = jest.fn();
const onClose = jest.fn();
const open = async (answer: TemplateReadiness) => {
  get.mockResolvedValue(answer);
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MakeDocumentWindow
        person={{ id: "anna", name: "Anna White", firstName: "Anna" }}
        templates={[template("t1", "Contract"), template("t2", "Handover")]}
        onMade={onMade}
        onClose={onClose}
      />
    </QueryClientProvider>,
  );
  await screen.findByRole("textbox", { name: "The document’s text" });
};

beforeAll(() => {
  Range.prototype.getClientRects = () => ({ length: 0, item: () => null, [Symbol.iterator]: [][Symbol.iterator] }) as unknown as DOMRectList;
  Range.prototype.getBoundingClientRect = () => new DOMRect();
  Element.prototype.scrollIntoView = jest.fn();
});
beforeEach(() => jest.clearAllMocks());

describe("a document for one person", () => {
  it("shows the first template with the person's values, and files it", async () => {
    generate.mockResolvedValue({ status: ActionStatus.SUCCESS });
    await open(ready([field("fullName")]));
    expect(screen.getByRole("button", { name: /Contract/ })).toHaveAttribute("aria-pressed", "true");
    expect(within(screen.getByRole("textbox", { name: "The document’s text" })).getAllByText("Anna White").length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("button", { name: "Save to Documents" }));
    await waitFor(() => expect(generate).toHaveBeenCalledWith({ id: "t1", userId: "anna", values: {} }));
    await waitFor(() => expect(success).toHaveBeenCalledWith("Saved to Documents"));
    expect(onMade).toHaveBeenCalled();
    expect(onClose).toHaveBeenCalled();
  });

  it("sends it and says who signs first", async () => {
    send.mockResolvedValue({ status: ActionStatus.SUCCESS, data: { signers: [{ userId: "anna", name: "Anna White", order: 1 }, { userId: "p", name: "Peter Clark", order: 2 }] } });
    await open(ready([field("fullName")]));
    fireEvent.click(screen.getByRole("button", { name: "Send for signature" }));
    await waitFor(() => expect(success).toHaveBeenCalledWith("Sent for signature. Anna signs first"));
  });

  it("asks for an empty field on Send, then sends what was typed", async () => {
    send.mockResolvedValue({ status: ActionStatus.SUCCESS, data: { signers: [{ userId: "anna", name: "Anna White", order: 1 }] } });
    await open(ready([EMPTY]));
    expect(screen.getByText("Badge is empty. Fill it in to make this document")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Send for signature" }));
    expect(send).not.toHaveBeenCalled();
    const input = await screen.findByLabelText("Badge", { selector: "input" });
    expect(screen.getByText("It’s saved to Anna’s profile too")).toBeInTheDocument();
    fireEvent.change(input, { target: { value: "A-17" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("A-17")).toBeInTheDocument();
    expect(screen.queryByText(/is empty/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Send for signature" }));
    await waitFor(() => expect(send).toHaveBeenCalledWith({ templateId: "t1", userId: "anna", signers: undefined, values: { "field:Badge": "A-17" } }));
  });

  it.each([
    ["a field the reader can't see", field("salary.monthly", { state: "HIDDEN", value: null }), /and you can’t see it for Anna White/],
    ["one they may not fill in", { ...EMPTY, fill: "NOT_ALLOWED" as const }, "Badge is empty. Ask someone who can fill it in"],
  ])("leaves only Close for %s", async (_, one, line) => {
    await open(ready([one]));
    expect(screen.getByText(line)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Save to Documents" })).not.toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Close" }).length).toBeGreaterThan(0);
  });

  it("only files what nobody signs", async () => {
    await open(ready([field("fullName")], []));
    expect(screen.getByRole("button", { name: "Save to Documents" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Send for signature" })).not.toBeInTheDocument();
  });

  it("asks who the guest is before sending", async () => {
    send.mockResolvedValue({ status: ActionStatus.SUCCESS, data: { signers: [{ userId: "anna", name: "Anna White", order: 1 }] } });
    await open(ready([field("fullName")], [ANNA, GUEST]));
    fireEvent.click(screen.getByRole("button", { name: "Send for signature" }));
    const guests = await screen.findByRole("dialog", { name: "Who signs outside the company" });
    fireEvent.click(within(guests).getByRole("button", { name: "Send for signature" }));
    expect(send).not.toHaveBeenCalled();
    const [name, email] = within(guests).getAllByRole("textbox");
    fireEvent.change(name, { target: { value: "Lea Roy" } });
    fireEvent.change(email, { target: { value: "lea@roy.com" } });
    fireEvent.click(within(guests).getByRole("button", { name: "Send for signature" }));
    await waitFor(() => expect(send.mock.calls[0][0].signers).toEqual([{ key: "g", order: 2, label: "Witness", guestName: "Lea Roy", guestEmail: "lea@roy.com" }]));
  });

  it("stays open with the reason when the PDF could not be made", async () => {
    generate.mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "Couldn’t make the PDF. Try again in a minute." });
    await open(ready([field("fullName")]));
    fireEvent.click(screen.getByRole("button", { name: "Save to Documents" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn’t make the PDF");
    expect(onClose).not.toHaveBeenCalled();
  });

  it("finds a template by name", async () => {
    await open(ready([field("fullName")]));
    fireEvent.change(screen.getByLabelText("Find a template"), { target: { value: "zzz" } });
    expect(screen.getByText("No templates found")).toBeInTheDocument();
  });
});
