import * as React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { TaskDialog } from "./TaskDialog";
import { aTask } from "@/test/fixtures/lifecycleProcess";
import type { Task, TaskResult } from "@/models/lifecycle";

jest.mock("@/components/modules/signing/hooks/useSigning", () => ({ useEnvelopesForPerson: () => ({ data: [] }) }));
jest.mock("@/components/modules/signing/actions/senderActions", () => ({ remindSigningAction: jest.fn() }));
jest.mock("@/components/modules/organization/modules/profile/actions/updateUserAttributesAction", () => ({ updateUserAttributesAction: jest.fn() }));
jest.mock("@/components/modules/automations/actions/automationActions", () => ({ decideAutomationApprovalAction: jest.fn() }));
jest.mock("@/components/modules/organization/modules/profile/modules/personalDocuments/services/documentService", () => ({
  documentService: { uploadPersonalDocument: jest.fn() },
}));
let mockResult: TaskResult | undefined;
jest.mock("../hooks/useTasksQueries", () => ({ useTaskResult: () => ({ data: mockResult }) }));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn(), showActionError: jest.fn(), showError: jest.fn() }));
// Menus open on pointer events jsdom does not send: the date menu and the people menu offer one choice each.
jest.mock("./MoveDueMenu", () => ({
  MoveDueMenu: ({ trigger, onMove }: { trigger: React.ReactElement; onMove: (date: string) => void }) => (
    <span>{trigger}<button type="button" onClick={() => onMove("2999-02-01")}>Tomorrow</button></span>
  ),
}));
jest.mock("./PersonMenu", () => ({
  PersonMenu: ({ trigger, onPick }: { trigger: React.ReactElement; onPick: (p: { id: string; firstName: string; lastName: string }) => void }) => (
    <span>{trigger}<button type="button" onClick={() => onPick({ id: "john", firstName: "John", lastName: "Davis" })}>John Davis</button></span>
  ),
}));

const TODAY = "2999-01-05";

const open = (task: Task, props: Partial<React.ComponentProps<typeof TaskDialog>> = {}) => {
  const handlers = {
    onComplete: jest.fn().mockResolvedValue(true),
    onMoveDue: jest.fn().mockResolvedValue(true),
    onReassign: jest.fn().mockResolvedValue(true),
    onCancelTask: jest.fn().mockResolvedValue(true),
    onClose: jest.fn(),
  };
  render(
    <TaskDialog
      task={task}
      today={TODAY}
      viewerId="me"
      onChanged={jest.fn()}
      {...handlers}
      {...props}
    />,
  );
  return handlers;
};

describe("TaskDialog", () => {
  beforeEach(() => {
    mockResult = undefined;
  });

  it("shows the facts: Due with how late it is, and who does it", () => {
    open(aTask({ dueDate: "2999-01-03" }), { can: { moveDue: false, reassign: false, cancel: false } });
    expect(screen.getByText("Due")).toBeInTheDocument();
    expect(screen.getByText("2 days late")).toBeInTheDocument();
    expect(screen.getByText("Who does it")).toBeInTheDocument();
    expect(screen.getByText("Peter Clark")).toBeInTheDocument();
  });

  it("names the reader under Who does it on their own task, with nothing to hand it on", () => {
    open(aTask({ assignee: { id: "me", name: "Kate Taylor" } }), { can: { moveDue: false, reassign: true, cancel: false } });
    expect(screen.getByText("Who does it")).toBeInTheDocument();
    expect(screen.getByText("Kate Taylor")).toBeInTheDocument();
    expect(screen.queryByText("About")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Change who does it" })).not.toBeInTheDocument();
  });

  it("changes nothing for a reader without the capabilities", () => {
    open(aTask(), { can: { moveDue: false, reassign: false, cancel: false } });
    expect(screen.queryByRole("button", { name: "Move the due date" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Change who does it" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Cancel task" })).not.toBeInTheDocument();
  });

  it("moves the date, gives it to somebody else and cancels it for a reader who may", async () => {
    const handlers = open(aTask(), { can: { moveDue: true, reassign: true, cancel: true } });
    expect(screen.getByRole("button", { name: "Move the due date" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Tomorrow" }));
    await waitFor(() => expect(handlers.onMoveDue).toHaveBeenCalledWith(expect.objectContaining({ id: "t1" }), "2999-02-01"));

    fireEvent.click(screen.getByRole("button", { name: "John Davis" }));
    await waitFor(() => expect(handlers.onReassign).toHaveBeenCalledWith(expect.objectContaining({ id: "t1" }), expect.objectContaining({ id: "john" })));

    fireEvent.click(screen.getByRole("button", { name: "Cancel task" }));
    await waitFor(() => expect(handlers.onCancelTask).toHaveBeenCalled());
    await waitFor(() => expect(handlers.onClose).toHaveBeenCalled());
  });

  it("asks for a new person when the one doing it has left", () => {
    open(aTask({ assignee: { id: "peter", name: "Peter Clark", left: true, leftOn: "2999-01-02" } }), { can: { moveDue: true, reassign: true, cancel: true } });
    expect(screen.getByText(/^Left /)).toBeInTheDocument();
    expect(screen.getByText("Peter has left the company. Pick who does it now.")).toBeInTheDocument();
  });

  it("asks for a new person also for somebody archived by hand, who has no last day", () => {
    open(aTask({ assignee: { id: "peter", name: "Peter Clark", left: true } }), { can: { moveDue: true, reassign: true, cancel: true } });
    expect(screen.getByText("Left")).toBeInTheDocument();
    expect(screen.getByText("Peter has left the company. Pick who does it now.")).toBeInTheDocument();
  });

  it("marks done the task the reader may do", async () => {
    const handlers = open(aTask({ assignee: { id: "me", name: "Kate Taylor" }, canComplete: true }));
    fireEvent.click(screen.getByRole("button", { name: "Mark done" }));
    await waitFor(() => expect(handlers.onComplete).toHaveBeenCalled());
  });

  it("says when and how a done task ended", () => {
    open(aTask({ status: "DONE", completedAt: "2998-11-28T10:00:00Z" }));
    expect(screen.getByText(/^Done · .*28 Nov/)).toBeInTheDocument();
  });

  it("names the file an upload was done with", () => {
    mockResult = {
      file: { id: "d1", name: "ID card.jpg", sizeBytes: 1258291, uploadedAt: "2998-11-28T10:00:00Z" },
      fields: null,
      answers: null,
    };
    open(aTask({ kind: "DOCUMENT", status: "DONE", completedAt: "2998-11-28T10:00:00Z" }));
    expect(screen.getByText("ID card.jpg")).toBeInTheDocument();
    expect(screen.getByText(/^1\.2 MB · uploaded .*28 Nov/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open the file" })).toHaveAttribute("href", "/organization/people/anna/documents");
  });

  it("shows the values a fields task saved", () => {
    mockResult = { file: null, fields: [{ id: "f1", value: "anna.miller@example.com" }], answers: null };
    open(aTask({
      kind: "FILL_FIELDS",
      status: "DONE",
      fields: [{ id: "f1", name: "Personal email", type: "EMAIL", filled: true, isRequired: false, options: [] }],
    }));
    expect(screen.getByText("Personal email")).toBeInTheDocument();
    expect(screen.getByText("anna.miller@example.com")).toBeInTheDocument();
  });

  it("quotes the first answers of a questionnaire", () => {
    mockResult = {
      file: null,
      fields: null,
      answers: {
        recipientId: "r1",
        person: null,
        answeredAt: "2998-12-10T10:00:00Z",
        answers: [
          { questionId: "q1", type: "LONG_TEXT", label: "How did your first days feel?", value: "Really good." },
          { questionId: "q2", type: "YES_NO", label: "Do you have everything you need?", value: true },
          { questionId: "q3", type: "SHORT_TEXT", label: "Anything else?", value: "No" },
        ],
      },
    };
    open(aTask({ kind: "QUESTIONNAIRE", status: "DONE", formQuestionCount: 3 }));
    expect(screen.getByText("Really good.")).toBeInTheDocument();
    expect(screen.getByText("Yes")).toBeInTheDocument();
    expect(screen.queryByText("Anything else?")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "See all answers" })).toBeInTheDocument();
  });
});
