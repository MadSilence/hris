import * as React from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { TemplateEditor } from "./TemplateEditor";
import { ActionStatus } from "@/components/models/ActionStatus";
import { saveTemplateAction } from "@/components/modules/lifecycle/actions/lifecycleActions";
import { useLifecycleTemplate } from "@/components/modules/lifecycle/hooks";
import { showUndoToast } from "@/lib/feedback/undoToast";
import type { Template } from "@/models/lifecycle";
import { partialMock } from "@/test/types";

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
  usePathname: () => "/processes/templates/t1",
}));
jest.mock("@/components/auth/useAccess", () => ({
  ...jest.requireActual("@/components/auth/useAccess"),
  useCanAccess: () => true,
}));
jest.mock("@/components/layout/BackLink/BackLink", () => ({ __esModule: true, default: () => <a href="/processes">Templates</a> }));
jest.mock("@/components/modules/lifecycle/actions/lifecycleActions");
jest.mock("@/components/modules/lifecycle/hooks", () => ({
  useLifecycleTemplate: jest.fn(),
  useInvalidateLifecycle: () => jest.fn().mockResolvedValue(undefined),
}));
jest.mock("@/lib/feedback/undoToast", () => ({ showUndoToast: jest.fn() }));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn(), showActionError: jest.fn(), showError: jest.fn() }));
jest.mock("@/components/modules/signing/hooks/useDocumentsSection", () => ({
  useDocumentTemplates: () => ({ isLoading: false, data: [] }),
}));
jest.mock("@/components/modules/forms/hooks", () => ({
  useFormsById: () => [],
  useForms: () => ({ data: [], isLoading: false }),
  useForm: () => ({ data: undefined }),
}));
jest.mock("@/components/modules/hub/hooks", () => ({ useHandbook: () => ({ data: undefined, isLoading: false }) }));
jest.mock("@/components/modules/settings/modules/attributes/hooks/AttributeGroup/useAttributeGroups", () => ({
  useAttributeGroups: () => ({ data: [] }),
}));
jest.mock("@/components/modules/organization/modules/profile/modules/personalDocuments/hooks/useDocumentCategories", () => ({
  useDocumentCategories: () => ({ data: [] }),
}));
jest.mock("@/components/modules/settings/shared/UserPickerField/UserPickerField", () => ({
  UserPickerField: () => <span>person picker</span>,
}));
jest.mock("@/components/ui/RowActionsMenu", () => ({
  RowActionsMenu: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  RowAction: ({ children, onClick }: { children: React.ReactNode; onClick: () => void }) => <button type="button" onClick={onClick}>{children}</button>,
  RowActionDestructive: ({ children, onClick }: { children: React.ReactNode; onClick: () => void }) => <button type="button" onClick={onClick}>{children}</button>,
}));

const EDITED = {
  welcome: { on: true, text: "Hi {firstName}", signedBy: { role: "COMPANY" as const } },
  firstDay: { on: false, rows: [] },
  meet: { on: false, people: [] },
};
jest.mock("@/components/modules/lifecycle/linkPage", () => ({
  EMPTY_PAGE: {},
  LinkPageWindow: ({ onDone }: { onDone: (page: object, people: object[]) => Promise<string | null> }) => (
    <button type="button" onClick={() => void onDone(EDITED, [])}>Keep the page</button>
  ),
}));

const template: Template = {
  id: "t1", type: "ONBOARDING", name: "Onboarding essentials", description: null, archivedAt: null, version: 4, deletable: false,
  items: [
    {
      id: "order", position: 0, kind: "TODO", title: "Order a laptop", description: null, dueKind: "OFFSET",
      offsetDays: -7, assigneeKind: "ONBOARDING_MANAGER", assigneeUserId: null, assigneeName: null,
      assigneeProblem: null, config: {}, waitsFor: [],
    },
    {
      id: "check", position: 1, kind: "TODO", title: "First month check-in", description: null, dueKind: "OFFSET",
      offsetDays: 26, assigneeKind: "TARGET", assigneeUserId: null, assigneeName: null,
      assigneeProblem: null, config: {}, waitsFor: [],
    },
  ],
};

const mocked = (data: Template) =>
  (useLifecycleTemplate as jest.Mock).mockReturnValue(partialMock<ReturnType<typeof useLifecycleTemplate>>({
    data, isLoading: false, error: null, refetch: jest.fn(),
  }));

const card = (title: string) => screen.getByRole("button", { name: new RegExp(`^${title},`) });

/** A drag the browser would make: the card's key rides on the data transfer. */
const dataTransfer = () => {
  const store: Record<string, string> = {};
  return {
    setData: (k: string, v: string) => { store[k] = v; },
    getData: (k: string) => store[k] ?? "",
    dropEffect: "move",
    effectAllowed: "move",
  };
};

describe("TemplateEditor", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useRealTimers();
    mocked(template);
    (saveTemplateAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS, data: { ...template, version: 5 } });
  });

  it("lays tasks out by person and phase, with the mentor row and the phase ranges", () => {
    render(<TemplateEditor templateId="t1" />);
    expect(screen.getByRole("table", { name: "Tasks by person and phase" })).toBeInTheDocument();
    expect(screen.getByText("Picked when a process starts")).toBeInTheDocument();
    expect(screen.getByText("7–30 days after")).toBeInTheDocument();
    expect(card("Order a laptop")).toHaveTextContent("7 days before");
    expect(card("First month check-in")).toHaveTextContent("26 days after");
    expect(screen.getByText("Saved")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /preview/i })).not.toBeInTheDocument();
  });

  it("opens a task from the keyboard: Enter on its card opens the task window", () => {
    render(<TemplateEditor templateId="t1" />);
    const order = card("Order a laptop");
    order.focus();
    fireEvent.keyDown(order, { key: "Enter" });
    const window = screen.getByRole("dialog");
    expect(within(window).getByLabelText("Task title")).toHaveValue("Order a laptop");
    expect(within(window).getByText("If it falls on a day off for the person doing it, it moves to the working day before.")).toBeInTheDocument();
  });

  it("moves a dragged task to another phase, and Undo puts it back", () => {
    render(<TemplateEditor templateId="t1" />);
    const transfer = dataTransfer();
    fireEvent.dragStart(card("Order a laptop"), { dataTransfer: transfer });
    // The onboarding manager's row, Day 1: rows of five phases, the new person first.
    const dayOne = screen.getAllByRole("cell")[6];
    fireEvent.dragOver(dayOne, { dataTransfer: transfer });
    fireEvent.drop(dayOne, { dataTransfer: transfer });

    expect(card("Order a laptop")).toHaveTextContent("Day 1");
    expect(showUndoToast).toHaveBeenCalledWith(expect.objectContaining({ message: "Task moved" }));
    const { onUndo } = (showUndoToast as jest.Mock).mock.calls[0][0] as { onUndo: () => void };
    act(() => onUndo());
    expect(card("Order a laptop")).toHaveTextContent("7 days before");
  });

  it("saves an unfinished task as a draft, says what it lacks and lists it", async () => {
    jest.useFakeTimers();
    render(<TemplateEditor templateId="t1" />);
    fireEvent.click(screen.getByRole("button", { name: "Add task for The new person · Week 1" }));
    const add = screen.getByRole("dialog");
    fireEvent.click(within(add).getByRole("radio", { name: /Questionnaire/ }));
    await act(async () => { fireEvent.click(within(add).getByRole("button", { name: "Add task" })); });
    fireEvent.click(screen.getByRole("button", { name: "Done" }));

    expect(screen.getByText("Add a title to finish it")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "1 draft task" })).toBeInTheDocument();

    await act(async () => { jest.advanceTimersByTime(1000); });
    await waitFor(() => expect(saveTemplateAction).toHaveBeenCalled());
    const body = (saveTemplateAction as jest.Mock).mock.calls[0][0].body as Template & { items: { title: string; kind: string; draft?: boolean; offsetDays: number }[] };
    const added = body.items.find((i) => i.kind === "QUESTIONNAIRE");
    expect(added).toMatchObject({ title: "", draft: true, offsetDays: 1 });
  });

  it("saves the link page only when it was changed", async () => {
    jest.useFakeTimers();
    mocked({ ...template, linkPage: { page: { ...EDITED, welcome: { ...EDITED.welcome, on: false } }, people: [] } });
    render(<TemplateEditor templateId="t1" />);
    fireEvent.click(screen.getByRole("button", { name: "Link page" }));
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Keep the page" })); });
    await act(async () => { await jest.advanceTimersByTimeAsync(5000); });
    expect(saveTemplateAction).toHaveBeenCalledTimes(1);
    expect(jest.mocked(saveTemplateAction).mock.calls[0][0].body.linkPage).toEqual(EDITED);

    fireEvent.click(card("Order a laptop"));
    fireEvent.change(screen.getByLabelText("Task title"), { target: { value: "Order a big laptop" } });
    await act(async () => { await jest.advanceTimersByTimeAsync(5000); });
    expect(saveTemplateAction).toHaveBeenCalledTimes(2);
    expect(jest.mocked(saveTemplateAction).mock.calls[1][0].body).not.toHaveProperty("linkPage");
  });

  it("has no Link page on an offboarding", () => {
    mocked({ ...template, type: "OFFBOARDING" });
    render(<TemplateEditor templateId="t1" />);
    expect(screen.queryByRole("button", { name: "Link page" })).not.toBeInTheDocument();
  });

  it("shows an archived template read-only, with Unarchive", () => {
    mocked({ ...template, archivedAt: "2026-12-01T00:00:00Z" });
    render(<TemplateEditor templateId="t1" />);
    expect(screen.getByText("An archived template can’t be changed or used. Unarchive it to edit it.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Unarchive" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Add task for/ })).not.toBeInTheDocument();
  });

  it("offers Delete only for a template no process has used", () => {
    const { unmount } = render(<TemplateEditor templateId="t1" />);
    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
    unmount();
    mocked({ ...template, deletable: true });
    render(<TemplateEditor templateId="t1" />);
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
  });
});
