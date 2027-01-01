import { fireEvent, render, screen, within } from "@testing-library/react";
import type { AnswerBlock } from "@/models/assistant";
import { takeFormDraft } from "@/components/modules/forms/shared";
import { FormDraftCard } from "./FormDraftCard";

const push = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

type FormBlock = Extract<AnswerBlock, { kind: "formDraft" }>;
const block = (patch: Partial<FormBlock> = {}): FormBlock => ({
  kind: "formDraft",
  id: "b1",
  state: "draft",
  form: {
    name: "Welcome survey",
    description: "A few questions before your first day.",
    category: "ONBOARDING",
    questions: [
      { id: "q1", type: "SHORT_TEXT", label: "What name do you go by?", required: true },
      { id: "q2", type: "SINGLE_CHOICE", label: "What’s your T-shirt size?", options: ["S", "M"], required: true },
      { id: "q3", type: "LONG_TEXT", label: "Anything we should know?", required: false },
    ],
  },
  ...patch,
});

describe("FormDraftCard", () => {
  beforeEach(() => {
    push.mockReset();
    sessionStorage.clear();
  });

  it("draws the draft: the label, the name with its category and Draft, the numbered questions with their types, the count", () => {
    render(<FormDraftCard block={block()} onChange={jest.fn()} />);
    expect(screen.getByText("Drafted by AI — review it in the editor")).toBeInTheDocument();
    expect(screen.getByText("Welcome survey")).toBeInTheDocument();
    // The category is green, as drawn.
    expect(screen.getByText("Onboarding")).toHaveClass("bg-status-approved-bg", "text-status-approved-text");
    expect(screen.getByText("Draft")).toBeInTheDocument();
    const rows = within(screen.getByRole("list", { name: "The form’s questions" })).getAllByRole("listitem");
    expect(rows.map((r) => r.textContent)).toEqual([
      "1What name do you go by?Short answer",
      "2What’s your T-shirt size?One choice",
      "3Anything we should know?Long answer",
    ]);
    expect(screen.getByText("3 questions · 2 required")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Dismiss" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open in editor" })).toBeInTheDocument();
  });

  it("Open in editor leaves the draft for a new form's editor and opens it from the chat", () => {
    const onNavigate = jest.fn();
    render(<FormDraftCard block={block()} onChange={jest.fn()} onNavigate={onNavigate} />);
    fireEvent.click(screen.getByRole("button", { name: "Open in editor" }));
    expect(onNavigate).toHaveBeenCalled();
    const href = push.mock.calls[0][0] as string;
    const match = /^\/forms\/new\?draft=([^&]+)&from=chat$/.exec(href);
    expect(match).not.toBeNull();
    expect(takeFormDraft(decodeURIComponent(match![1]))).toEqual({
      name: "Welcome survey",
      description: "A few questions before your first day.",
      category: "ONBOARDING",
      colour: "ACCENT",
      icon: "TASK",
      header: "COLOR",
      headerFileId: null,
      questions: block().form.questions,
    });
    // Taken once from storage: a reload or another tab finds nothing.
    expect(sessionStorage.getItem(`noddo.forms.draft.${decodeURIComponent(match![1])}`)).toBeNull();
  });

  it("Dismiss folds the card into one line", () => {
    const onChange = jest.fn();
    const { rerender } = render(<FormDraftCard block={block()} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ state: "dismissed" }));
    rerender(<FormDraftCard block={block({ state: "dismissed" })} onChange={onChange} />);
    expect(screen.getByText("Welcome survey · dismissed")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
