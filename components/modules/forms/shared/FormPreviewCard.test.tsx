import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import type { Form, FormQuestion } from "@/models/forms";
import { FormPreviewCard } from "./FormPreviewCard";
import { FormPlaceContext, type FormPlace } from "./formInNewTab";

let canEdit = true;
let form: Form | undefined;

jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: () => canEdit }));
jest.mock("@/components/modules/forms/hooks", () => ({
  useForm: () => ({ data: form, isLoading: false }),
}));
jest.mock("@/components/modules/forms/actions", () => ({ copyFormForAction: jest.fn() }));

const question = (n: number): FormQuestion => ({ id: `q${n}`, type: "SHORT_TEXT", label: `Question ${n}` });

const formWith = (count: number, usedBy: string | null = null): Form => ({
  id: "f1",
  name: "First month check-in",
  description: null,
  category: null,
  look: { colour: "ACCENT", icon: "TASK", header: "NONE", headerFileId: null },
  questions: Array.from({ length: count }, (_, i) => question(i + 1)),
  timesSent: 0,
  hasAnswers: false,
  archivedAt: null,
  updatedAt: "2026-12-01T10:00:00",
  version: 1,
  usedBy,
});

const show = (place: FormPlace | null, props: Partial<React.ComponentProps<typeof FormPreviewCard>> = {}) =>
  render(
    <FormPlaceContext.Provider value={place}>
      <FormPreviewCard formId="f1" onCopied={jest.fn()} {...props} />
    </FormPlaceContext.Provider>,
  );

beforeEach(() => {
  canEdit = true;
  form = undefined;
});

describe("FormPreviewCard", () => {
  it("shows three questions with no toggle when the form has three", () => {
    form = formWith(3);
    show("AUTOMATION:a1");
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.queryByRole("button", { name: /Show/ })).not.toBeInTheDocument();
  });

  it("shows the first three of more, and all of them on Show all, until Show less", () => {
    form = formWith(5);
    show("AUTOMATION:a1");
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    fireEvent.click(screen.getByRole("button", { name: "Show all 5 questions" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
    fireEvent.click(screen.getByRole("button", { name: "Show less" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });

  it("offers a copy of a company form, in the place's words", () => {
    form = formWith(2);
    show("AUTOMATION:a1");
    expect(screen.getByRole("button", { name: "Edit a copy" })).toBeInTheDocument();
    expect(screen.getByText("Opens in a new tab. Only this flow uses the copy.")).toBeInTheDocument();
  });

  it("edits the place's own copy once it has one", () => {
    form = formWith(2, "TEMPLATE:t1");
    show("TEMPLATE:t1");
    expect(screen.getByRole("button", { name: "Edit form" })).toBeInTheDocument();
    expect(screen.getByText("This template’s own copy. Opens in a new tab.")).toBeInTheDocument();
  });

  it("treats another place's copy as a form to copy", () => {
    form = formWith(2, "TEMPLATE:other");
    show("TEMPLATE:t1");
    expect(screen.getByRole("button", { name: "Edit a copy" })).toBeInTheDocument();
    expect(screen.getByText("Opens in a new tab. Only this template uses the copy.")).toBeInTheDocument();
  });

  it("shows the questions with no Edit to a reader who may not edit forms, or where the field is read-only", () => {
    form = formWith(2);
    canEdit = false;
    const { unmount } = show("AUTOMATION:a1");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.queryByRole("button", { name: /Edit/ })).not.toBeInTheDocument();
    unmount();
    canEdit = true;
    show("AUTOMATION:a1", { readOnly: true });
    expect(screen.queryByRole("button", { name: /Edit/ })).not.toBeInTheDocument();
  });

  it("says when the form has no questions yet", () => {
    form = formWith(0);
    show("AUTOMATION:a1");
    expect(screen.getByText("This form has no questions yet.")).toBeInTheDocument();
  });
});
