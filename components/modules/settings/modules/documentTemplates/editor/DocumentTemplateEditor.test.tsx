import * as React from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { DocumentTemplate } from "@/models/documentTemplates";
import { DocumentTemplateEditor } from "./DocumentTemplateEditor";

import { NotFoundError } from "@/lib/errors/exceptions";
import type { TemplateEditEvent } from "@/api/modules/operations/propose/draftDocumentTemplate";
import { keepWriting, takeFailedDescription } from "../shared";

const get = jest.fn();
const push = jest.fn();
const saveDraft = jest.fn();
const update = jest.fn();
const publish = jest.fn();
const restore = jest.fn();
const hold = jest.fn();
const replace = jest.fn();
const router = { push, replace };
const append = jest.fn();
const removeMessage = jest.fn();
const match = jest.fn();
let assistantOpen = false;
let assistantShown = false;
let offerEdit: (edit: TemplateEditEvent) => void = () => undefined;

jest.mock("next/navigation", () => ({ useRouter: () => router }));
jest.mock("@/components/providers/AppDataProvider", () => ({ useAppDataContext: () => ({ internalApiClient: { get, query: async () => ({ items: [], nextCursor: null, summary: { total: 0 } }) } }) }));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({
  useCurrentUser: () => ({ userId: "me", user: { firstName: "Emma", lastName: "Brown" } }),
  useOptionalCurrentUserId: () => "me",
}));
jest.mock("@/components/providers/CompanyDataProvider", () => ({ useCompanyData: () => ({ company: { name: "Acme", companyLogo: null } }) }));
jest.mock("@/components/providers/AssistantContext", () => ({
  useAssistant: () => ({ open: assistantOpen, store: { append, removeMessage } }),
  useAssistantPageFacts: () => undefined,
}));
jest.mock("@/components/modules/assistant", () => ({
  useAssistantShown: () => assistantShown,
  useTemplateEdits: (_id: string, onEdit: (edit: TemplateEditEvent) => void) => {
    offerEdit = onEdit;
  },
}));
jest.mock("@/components/hooks/useDocumentCategories", () => ({ useDocumentCategories: () => ({ data: [] }) }));
jest.mock("@/components/modules/archive", () => ({
  useArchiveWithUndo: () => hold,
  useRestoreAsking: () => ({ start: jest.fn(), isPending: false, dialog: null }),
}));
jest.mock("../actions", () => ({
  matchBlanksAction: (blanks: unknown) => match(blanks),
  saveTemplateDraftAction: (input: unknown) => saveDraft(input),
  updateTemplateAction: (input: unknown) => update(input),
  restoreTemplateVersionAction: (input: unknown) => restore(input),
  publishTemplateAction: (input: unknown) => publish(input),
}));

const template = (more: Partial<DocumentTemplate> = {}): DocumentTemplate => ({
  id: "t1",
  name: "Employment contract",
  description: null,
  categoryId: null,
  fields: [],
  signers: [{ key: "a", kind: "PERSON", userId: null, order: 1, label: "Employee" }],
  requiresQes: false,
  envelopeExpiryDays: 30,
  archivedAt: null,
  archivedByName: null,
  version: 4,
  problems: [],
  draftBody: JSON.stringify({
    type: "doc",
    content: [
      { type: "paragraph", attrs: { id: "p" }, content: [{ type: "field", attrs: { key: "field:Cost center" } }] },
      { type: "signature", attrs: { id: "s", signer: "a" } },
    ],
  }),
  currentVersion: null,
  draftAhead: true,
  draftUpdatedAt: null,
  draftProblems: [],
  published: null,
  signerNames: {},
  blanks: 0,
  leftOut: [],
  writing: false,
  ...more,
});
const PUBLISHED = { number: 1, at: "2026-01-02T10:00:00Z", byName: "Emma Brown", signers: [], requiresQes: false, envelopeExpiryDays: 30 };
const field = (key: string) => ({ key, name: null, state: "FILLED", value: "x", fill: null, type: null, options: [] });

const open = async (loaded: DocumentTemplate) => {
  get.mockImplementation(async (path: string) =>
    path.endsWith("archive-impact") ? { automations: [], processTemplates: [], tasks: 0, legalEntities: [] } : path.includes("/fields") ? [field("fullName"), field("field:Tax ID")] : loaded,
  );
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <DocumentTemplateEditor id="t1" />
    </QueryClientProvider>,
  );
  await screen.findByRole("textbox", { name: "The document’s text" });
  await screen.findByRole("button", { name: loaded.blanks > 0 ? "Fill in" : "Full name" });
};

beforeAll(() => {
  Range.prototype.getClientRects = () => ({ length: 0, item: () => null, [Symbol.iterator]: [][Symbol.iterator] }) as unknown as DOMRectList;
  Range.prototype.getBoundingClientRect = () => new DOMRect();
  Element.prototype.scrollIntoView = jest.fn();
});
beforeEach(() => {
  jest.clearAllMocks();
  assistantOpen = false;
  assistantShown = false;
  sessionStorage.clear();
  localStorage.clear();
  saveDraft.mockImplementation(async ({ draft }) => ({ status: ActionStatus.SUCCESS, data: template({ version: 5, draftBody: draft.body, signers: draft.signers }) }));
});

describe("the template editor", () => {
  it("opens a draft without sending anything", async () => {
    await open(template());
    expect(screen.getByText("Draft · Saved")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Publish" })).toBeInTheDocument();
    await act(() => new Promise((resolve) => setTimeout(resolve, 900)));
    expect(saveDraft).not.toHaveBeenCalled();
  });

  it("offers no publishing when nothing changed since", async () => {
    await open(template({ published: PUBLISHED, currentVersion: 1, draftAhead: false }));
    expect(screen.getByText(/^Published 2 Jan/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Publish/ })).not.toBeInTheDocument();
  });

  it("puts a clicked field into the text and saves it with the version it read", async () => {
    await open(template());
    fireEvent.click(screen.getByRole("button", { name: "Full name" }));
    await waitFor(() => expect(saveDraft).toHaveBeenCalled(), { timeout: 2000 });
    const { draft } = saveDraft.mock.calls[0][0];
    expect(draft.version).toBe(4);
    expect(draft.body).toContain('"key":"fullName"');
    expect(draft.signers).toHaveLength(1);
  });

  it("adds a second signer with the signature: the manager, after the person", async () => {
    await open(template());
    fireEvent.click(screen.getByRole("button", { name: /^Signature/ }));
    await waitFor(() => expect(saveDraft).toHaveBeenCalled(), { timeout: 2000 });
    expect(saveDraft.mock.calls[0][0].draft.signers).toMatchObject([
      { kind: "PERSON", order: 1 },
      { kind: "MANAGER", order: 2, label: "Employer" },
    ]);
  });

  it("takes the signer out of the text from the settings", async () => {
    await open(template());
    fireEvent.click(screen.getByRole("radio", { name: "Settings" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove The person" }));
    await waitFor(() => expect(saveDraft).toHaveBeenCalled(), { timeout: 2000 });
    const { draft } = saveDraft.mock.calls[0][0];
    expect(draft.signers).toEqual([]);
    expect(draft.body).not.toContain("signature");
  });

  it("publishes nothing over a field that is gone: says so and opens its window", async () => {
    const problems = [{ kind: "FIELD_GONE" as const, key: "field:Cost center", name: "Cost center", places: [] }];
    await open(template({ draftProblems: problems }));
    fireEvent.click(screen.getByRole("button", { name: "Publish" }));
    expect(await screen.findByText("Not published yet: one field in the text no longer exists")).toBeInTheDocument();
    const window = await screen.findByRole("dialog");
    expect(within(window).getByText("Cost center no longer exists")).toBeInTheDocument();
    expect(publish).not.toHaveBeenCalled();
  });

  it("publishes the first version at once, and asks what changed for the next", async () => {
    publish.mockResolvedValue({ status: ActionStatus.SUCCESS, data: template({ published: PUBLISHED, currentVersion: 1, draftAhead: true }) });
    await open(template());
    fireEvent.click(screen.getByRole("button", { name: "Publish" }));
    await waitFor(() => expect(publish).toHaveBeenCalledWith({ id: "t1", note: null }));
    fireEvent.click(await screen.findByRole("button", { name: "Publish changes" }));
    fireEvent.change(await screen.findByLabelText(/What changed/), { target: { value: "Two weeks" } });
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Publish changes" }));
    await waitFor(() => expect(publish).toHaveBeenLastCalledWith({ id: "t1", note: "Two weeks" }));
  });

  it("is only read when archived", async () => {
    get.mockResolvedValue(template({ archivedAt: "2026-11-04T10:00:00Z", archivedByName: "Emma Brown" }));
    render(
      <QueryClientProvider client={new QueryClient()}>
        <DocumentTemplateEditor id="t1" />
      </QueryClientProvider>,
    );
    expect(await screen.findByRole("textbox")).toHaveAttribute("contenteditable", "false");
    expect(screen.getByRole("button", { name: "Unarchive" })).toBeInTheDocument();
    expect(screen.queryByRole("toolbar")).not.toBeInTheDocument();
  });

  it("folds the block into icons while the assistant is open, one block at a time", async () => {
    assistantOpen = true;
    get.mockImplementation(async (path: string) => (path.includes("/fields") ? [field("fullName")] : template()));
    render(
      <QueryClientProvider client={new QueryClient()}>
        <DocumentTemplateEditor id="t1" />
      </QueryClientProvider>,
    );
    fireEvent.click(await screen.findByRole("button", { name: "Insert" }));
    expect(await screen.findByRole("button", { name: "Full name" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Settings" }));
    expect(screen.queryByRole("button", { name: "Full name" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByText("Who signs")).not.toBeInTheDocument();
  });

  const text = (...content: unknown[]) => JSON.stringify({ type: "doc", content });
  const paragraph = (id: string, ...content: unknown[]) => ({ type: "paragraph", attrs: { id }, content });
  const words = (value: string) => ({ type: "text", text: value });
  const lastDraft = () => JSON.stringify(JSON.parse(saveDraft.mock.calls.at(-1)[0].draft.body));

  it("puts an older version's text in the draft and names what differs only where something does", async () => {
    const watched = global.ResizeObserver;
    global.ResizeObserver = class {
      observe = jest.fn();
      unobserve = jest.fn();
      disconnect = jest.fn();
    };
    const old = (number: number, words: string) => ({
      ...PUBLISHED,
      number,
      publishedAt: `2026-01-0${number}T10:00:00Z`,
      publishedByName: "Emma Brown",
      note: `Note ${number}`,
      body: text(paragraph("p", { type: "text", text: words })),
      signerNames: {},
    });
    const loaded = template({ published: PUBLISHED, currentVersion: 2, draftAhead: false, signers: [], draftBody: old(2, "New words").body });
    get.mockImplementation(async (path: string) => {
      if (path.includes("/fields")) return [field("fullName")];
      if (path.endsWith("/versions")) return [old(2, "New words"), old(1, "Old words")];
      if (path.includes("/changes")) return path.endsWith("to=1") ? ["p"] : [];
      return loaded;
    });
    restore.mockResolvedValue({ status: ActionStatus.SUCCESS, data: { ...loaded, version: 5, draftAhead: true, draftBody: old(1, "Old words").body } });
    render(
      <React.StrictMode>
        <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
          <DocumentTemplateEditor id="t1" />
        </QueryClientProvider>
      </React.StrictMode>,
    );
    fireEvent.click(await screen.findByRole("radio", { name: "Versions" }));
    fireEvent.click(await screen.findByRole("button", { name: /Note 2/ }));
    await screen.findByRole("button", { name: "Use this version" });
    expect(screen.queryByText("Different from the draft")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Note 1/ }));
    expect(await screen.findByText("Different from the draft")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Use this version" }));
    fireEvent.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Use this version" }));
    await waitFor(() => expect(restore).toHaveBeenCalledWith({ id: "t1", version: 1 }));
    expect(await screen.findByRole("button", { name: "Bold" })).toBeInTheDocument();
    expect(screen.getByText("Old words")).toBeInTheDocument();
    global.ResizeObserver = watched;
  });

  it("goes to a word left to write instead of publishing, and Add puts the words in its place", async () => {
    const problem = { kind: "WORD_TO_WRITE" as const, key: "w1", name: "City of the court", places: [] };
    await open(template({
      signers: [],
      draftProblems: [problem],
      draftBody: text(paragraph("p", words("Courts in "), { type: "toWrite", attrs: { id: "w1", hint: "City of the court", example: "Berlin" } }, words("."))),
    }));
    fireEvent.click(screen.getByRole("button", { name: "Publish" }));
    expect(await screen.findByText("Not published yet: something is still for you to write")).toBeInTheDocument();
    expect(publish).not.toHaveBeenCalled();
    const input = await screen.findByPlaceholderText("Berlin, for example");
    fireEvent.change(input, { target: { value: "Vilnius" } });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    await waitFor(() => expect(saveDraft).toHaveBeenCalled(), { timeout: 2000 });
    expect(lastDraft()).toContain("Vilnius");
    expect(lastDraft()).not.toContain("toWrite");
  });

  const BLANKS = text(
    paragraph("p", words("Made on "), { type: "blank", attrs: { id: "b1", text: "____", suggestion: null } }, words(" and signed by "), { type: "blank", attrs: { id: "b2", text: "……", suggestion: null } }),
  );

  it("suggests a field for each blank, fills in the chosen ones and leaves the rest as they were", async () => {
    assistantShown = true;
    match.mockResolvedValue({ status: ActionStatus.SUCCESS, data: { kind: "matched", fields: { b1: "fullName" } } });
    await open(template({ signers: [], blanks: 2, leftOut: [{ kind: "IMAGES", count: 2 }, { kind: "HEADER", count: 1 }], draftBody: BLANKS }));
    const block = screen.getByRole("complementary", { name: "2 blanks to fill" });
    expect(within(block).getByText("Left out: 2 images and the page header. noddo puts your logo there")).toBeInTheDocument();
    await waitFor(() => expect(within(block).getByRole("combobox", { name: /Made on/ })).toHaveTextContent("Full name"));
    fireEvent.click(within(block).getByRole("button", { name: "Fill in" }));
    await waitFor(() => expect(lastDraft()).not.toContain('"blank"'), { timeout: 2000 });
    expect(lastDraft()).toContain('"key":"fullName"');
    expect(lastDraft()).toContain("……");
    expect(screen.queryByText(/blanks? to fill/)).not.toBeInTheDocument();
  });

  it("asks at once who fills it in while nobody signs, and puts their signature into the text", async () => {
    await open(template({ signers: [], draftBody: text(paragraph("p", words("Account:"))) }));
    fireEvent.click(screen.getByRole("button", { name: /^To fill in/ }));
    fireEvent.click(await screen.findByRole("option", { name: "The person" }));
    await waitFor(() => expect(saveDraft.mock.lastCall?.[0].draft.signers).toMatchObject([{ kind: "PERSON", order: 1, label: "Employee" }]), { timeout: 2000 });
    const { draft } = saveDraft.mock.lastCall![0];
    expect(draft.body.split(`"signer":"${draft.signers[0].key}"`)).toHaveLength(3);
    expect(await screen.findByRole("textbox", { name: "What to fill in" })).toBeInTheDocument();
  });

  it("asks noddo AI nothing where there is none, and Skip leaves the text as it was", async () => {
    await open(template({ signers: [], blanks: 2, draftBody: BLANKS }));
    expect(match).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Skip" }));
    await waitFor(() => expect(saveDraft).toHaveBeenCalled(), { timeout: 2000 });
    expect(lastDraft()).toContain("____");
    expect(lastDraft()).not.toContain('"field"');
  });

  const OLD = text(paragraph("p", words("Notice is one month.")));
  const edit = (was: string): TemplateEditEvent => ({
    templateId: "t1",
    changes: [{ blockId: "p", was, mode: "replace", nodes: [{ type: "paragraph", attrs: { id: "p" }, content: [{ type: "text", text: "Notice is two weeks." }] }] }],
  });

  it("keeps a change by noddo AI out of the text and out of publishing until Keep", async () => {
    await open(template({ signers: [], draftBody: OLD }));
    act(() => offerEdit(edit("Notice is one month.")));
    const box = await screen.findByRole("group", { name: "A change by noddo AI" });
    fireEvent.click(screen.getByRole("button", { name: "Publish" }));
    expect(await screen.findByText("Not published yet: keep or undo the change by noddo AI")).toBeInTheDocument();
    expect(publish).not.toHaveBeenCalled();
    expect(saveDraft).not.toHaveBeenCalled();
    fireEvent.click(within(box).getByRole("button", { name: "Keep" }));
    await waitFor(() => expect(saveDraft).toHaveBeenCalled(), { timeout: 2000 });
    expect(lastDraft()).toContain("two weeks");
    expect(lastDraft()).not.toContain("one month");
    expect(screen.queryByRole("group", { name: "A change by noddo AI" })).not.toBeInTheDocument();
  });

  it("drops a change on Undo, and one drafted to words that are gone", async () => {
    await open(template({ signers: [], draftBody: OLD }));
    act(() => offerEdit(edit("Something else.")));
    expect(screen.queryByRole("group", { name: "A change by noddo AI" })).not.toBeInTheDocument();
    act(() => offerEdit(edit("Notice is one month.")));
    fireEvent.click(within(await screen.findByRole("group", { name: "A change by noddo AI" })).getByRole("button", { name: "Undo" }));
    expect(screen.queryByRole("group", { name: "A change by noddo AI" })).not.toBeInTheDocument();
    await act(() => new Promise((resolve) => setTimeout(resolve, 900)));
    expect(saveDraft).not.toHaveBeenCalled();
  });

  describe("while noddo AI writes", () => {
    const load = () =>
      render(
        <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
          <DocumentTemplateEditor id="t1" />
        </QueryClientProvider>,
      );
    beforeEach(() => keepWriting("t1", { description: "An agreement", chatId: "c1", messageId: "m1" }));

    it("is only read, then opens as a draft and names in the chat what is left to write", async () => {
      let writing = true;
      const body = text(paragraph("p", { type: "toWrite", attrs: { id: "w1", hint: "City of the court" } }));
      get.mockImplementation(async (path: string) => (path.includes("/fields") ? [field("fullName")] : template({ signers: [], writing, draftBody: body })));
      load();
      expect(await screen.findByText("noddo AI is writing…")).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Publish" })).not.toBeInTheDocument();
      expect(append).not.toHaveBeenCalled();
      writing = false;
      expect(await screen.findByRole("button", { name: "Publish" }, { timeout: 4000 })).toBeInTheDocument();
      expect(removeMessage).toHaveBeenCalledWith("c1", "m1");
      expect(append).toHaveBeenCalledTimes(1);
      expect(append.mock.calls[0][1].blocks[0].text).toContain("One thing is for you to write: city of the court.");
    });

    it("goes back to the list with the description when it did not work out", async () => {
      let gone = false;
      get.mockImplementation(async (path: string) => {
        if (path.includes("/fields")) return [];
        if (gone) throw new NotFoundError("gone", { status: 404 });
        return template({ writing: true });
      });
      load();
      await screen.findByText("noddo AI is writing…");
      gone = true;
      await waitFor(() => expect(replace).toHaveBeenCalledWith("/settings/people/document-templates"), { timeout: 4000 });
      expect(takeFailedDescription()).toBe("An agreement");
    });
  });
});
