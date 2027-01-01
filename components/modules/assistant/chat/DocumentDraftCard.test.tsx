import { act, fireEvent, render, screen } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { AnswerBlock } from "@/models/assistant";
import { DocumentDraftCard } from "./DocumentDraftCard";

const push = jest.fn();
const create = jest.fn();
let published: object | null = null;
jest.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
jest.mock("@/components/modules/settings/modules/documentTemplates/actions", () => ({ createDraftedTemplateAction: (draft: unknown) => create(draft) }));
jest.mock("@/components/modules/settings/modules/documentTemplates/hooks", () => ({
  ...jest.requireActual("@/components/modules/settings/modules/documentTemplates/hooks/useTemplateWords"),
  useDocumentTemplate: () => ({ data: { published } }),
  useInvalidateTemplates: () => jest.fn(),
}));

const body = JSON.stringify({
  type: "doc",
  content: [
    { type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "Agreement" }] },
    { type: "heading", attrs: { level: 3 }, content: [{ type: "text", text: "1. How long it lasts" }] },
    { type: "paragraph", content: [{ type: "field", attrs: { key: "startDate" } }] },
    { type: "heading", attrs: { level: 3 }, content: [{ type: "text", text: "2. Law" }] },
    { type: "paragraph", content: [{ type: "toWrite", attrs: { id: "w", hint: "City" } }] },
    { type: "signature", attrs: { signer: "a" } },
  ],
});
type Block = Extract<AnswerBlock, { kind: "documentDraft" }>;
const block: Block = { kind: "documentDraft", id: "d", state: "draft", draft: { name: "Agreement", body, signers: [], category: { id: "c", name: "Agreements" } } };

describe("a document drafted in the chat", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    published = null;
  });

  it("shows its sections and what is in them", () => {
    render(<DocumentDraftCard block={block} onChange={jest.fn()} />);
    const [lasts, law] = screen.getAllByRole("listitem");
    expect(lasts).toHaveTextContent("1How long it lastsStart date");
    expect(law).toHaveTextContent("2Law1 blank");
    expect(screen.getByText("1 field · 1 signature · 1 blank to fill")).toBeInTheDocument();
  });

  it("creates the template only when it is opened, and says why it could not", async () => {
    const onChange = jest.fn();
    render(<DocumentDraftCard block={block} onChange={onChange} />);
    expect(create).not.toHaveBeenCalled();
    create.mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "No right" });
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Open in editor" })));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ state: "failed", failure: "No right" }));
    create.mockResolvedValue({ status: ActionStatus.SUCCESS, data: { id: "t9", name: "Agreement (2)" } });
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Open in editor" })));
    expect(create).toHaveBeenLastCalledWith({ name: "Agreement", categoryId: "c", body, signers: [] });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ state: "opened", templateId: "t9" }));
    expect(push).toHaveBeenCalledWith("/settings/people/document-templates/t9");
  });

  it("says when the opened one is published", () => {
    published = { number: 1 };
    render(<DocumentDraftCard block={{ ...block, state: "opened", templateId: "t9" }} onChange={jest.fn()} />);
    expect(screen.getByText("Published")).toBeInTheDocument();
    expect(screen.queryByText(/blank/)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Dismiss" })).not.toBeInTheDocument();
  });
});
