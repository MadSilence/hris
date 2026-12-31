import * as React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { TaskDialog } from "./TaskDialog";
import { updateUserAction } from "@/components/modules/organization/modules/profile/actions/updateUserAction";
import { showSuccess } from "@/lib/errors/errorToast";
import { aTask } from "@/test/fixtures/lifecycleProcess";
import type { Task, TaskResult } from "@/models/lifecycle";

jest.mock("@/components/modules/signing/hooks/useSigning", () => ({ useEnvelopesForPerson: () => ({ data: [] }) }));
jest.mock("@/components/modules/signing/actions/senderActions", () => ({ remindSigningAction: jest.fn() }));
jest.mock("@/components/modules/organization/modules/profile/actions/updateUserAction", () => ({ updateUserAction: jest.fn() }));
jest.mock("@/components/modules/automations/actions/automationActions", () => ({ decideAutomationApprovalAction: jest.fn() }));
jest.mock("@/components/modules/personalDocuments/services/documentService", () => ({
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

describe("a task that could not get its form or its document", () => {
  it("says why its form is missing, and that it will come", () => {
    open(aTask({ kind: "QUESTIONNAIRE", sendProblem: { code: "FO00003", params: ["How is it going?"] } }));
    expect(screen.getByText("This task has no form yet")).toBeInTheDocument();
    expect(screen.getByText("A question in this form is incomplete: How is it going?.")).toBeInTheDocument();
    expect(screen.getByText("Once the form is fixed, it arrives here within an hour.")).toBeInTheDocument();
  });

  it("promises nothing when the form is gone", () => {
    open(aTask({ kind: "QUESTIONNAIRE", sendProblem: { code: "FO00001", params: [] } }));
    expect(screen.getByText("This form is gone — it may have been deleted.")).toBeInTheDocument();
    expect(screen.queryByText(/within an hour/)).not.toBeInTheDocument();
  });

  it("tells whoever may cancel a signature what to do, and nobody else", () => {
    const sign = aTask({ kind: "SIGN", sendProblem: { code: "SEND_FAILED", params: [] } });
    open(sign, { can: { moveDue: true, reassign: true, cancel: true } });
    expect(screen.getByText("This document wasn’t sent to sign")).toBeInTheDocument();
    expect(screen.getByText("Something went wrong on our side.")).toBeInTheDocument();
    expect(screen.getByText(/cancel this task and add it again/)).toBeInTheDocument();
    cleanup();
    open(sign);
    expect(screen.queryByText(/cancel this task and add it again/)).not.toBeInTheDocument();
  });
});

describe("deleting a task added by hand", () => {
  const byHand = () => aTask({ kind: "TODO", canDelete: true });

  it("is offered only on a task that may be deleted, where the page can do it", () => {
    open(aTask({ kind: "TODO", canDelete: false }), { onDelete: jest.fn() });
    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
  });

  it("asks nothing and closes the window", async () => {
    const onDelete = jest.fn().mockResolvedValue(true);
    const { onClose } = open(byHand(), { onDelete });
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(onDelete).toHaveBeenCalledWith(expect.objectContaining({ canDelete: true }));
  });

  it("keeps the window and says so when it could not be deleted", async () => {
    const { onClose } = open(byHand(), { onDelete: jest.fn().mockResolvedValue(false) });
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(await screen.findByText("We couldn’t delete it. Nothing is lost. Try again.")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe("TaskDialog", () => {
  beforeEach(() => {
    mockResult = undefined;
  });

  it("writes a filled field as it was asked for: its unit, its decimals, its hidden year", () => {
    const field = { type: "NUMBER", filled: true, isRequired: false, options: [] };
    mockResult = { file: null, answers: null, fields: [{ id: "h", value: "41.5" }, { id: "b", value: "1990-03-14" }] };
    open(aTask({
      kind: "FILL_FIELDS", status: "DONE",
      fields: [{ ...field, id: "h", name: "Height", unit: "cm", decScale: 2 }, { ...field, id: "b", name: "Birthday", type: "DATE", dateHideYear: true }],
    }));
    expect(screen.getByText("41.50 cm")).toBeInTheDocument();
    expect(screen.queryByText(/1990/)).not.toBeInTheDocument();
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

  it("reads the facts as one line under the title, the pill right after the date", () => {
    open(aTask({ dueDate: "2999-01-03" }), { can: { moveDue: false, reassign: false, cancel: false } });
    const line = screen.getByText("Due").parentElement?.parentElement;
    expect(line).toHaveTextContent(/^Due.*3 Jan.*2 days late·Who does it.*Peter Clark$/);
    const title = screen.getByRole("heading", { name: "Order a laptop" });
    expect(title.compareDocumentPosition(line as Node)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("names where an upload goes on a line of its own, without a second dot", () => {
    open(aTask({ kind: "DOCUMENT", category: { id: "c1", name: "Personal" } }), { can: { moveDue: false, reassign: false, cancel: false } });
    const fact = screen.getByText("Goes to").parentElement;
    expect(fact).toHaveTextContent("Goes toDocuments › Personal");
    expect(fact).toHaveClass("basis-full");
    expect(screen.getAllByText("·")).toHaveLength(1);
  });

  it("gives the title the first line, beside the close button, when the task comes from nowhere", () => {
    open(aTask({ processId: null, processType: null, source: "MANUAL" }));
    const close = screen.getByRole("button", { name: "Close" });
    expect(screen.getByRole("heading", { name: "Order a laptop" }).parentElement).toBe(close.parentElement);
  });

  it("keeps the label above the title when the task has one", () => {
    open(aTask());
    const close = screen.getByRole("button", { name: "Close" });
    expect(close.parentElement).toHaveTextContent("Onboarding");
    expect(close.parentElement).not.toContainElement(screen.getByRole("heading", { name: "Order a laptop" }));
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

  it("offers a form's answers to its assignee only, not to whoever may close the task for them", () => {
    const form = { kind: "QUESTIONNAIRE" as const, formRecipientId: "r1", canComplete: true };
    open(aTask(form));
    expect(screen.queryByRole("link", { name: "Answer" })).not.toBeInTheDocument();
    open(aTask({ ...form, assignee: { id: "me", name: "Kate Taylor" } }));
    expect(screen.getByRole("link", { name: "Answer" })).toHaveAttribute("href", "/forms/answer/r1");
  });

  it("gives nobody else a signature to do", () => {
    open(aTask({ kind: "SIGN" }), { can: { moveDue: true, reassign: true, cancel: true } });
    expect(screen.queryByRole("button", { name: "Change who does it" })).not.toBeInTheDocument();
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

  describe("the home address", () => {
    const address = {
      id: "home", name: "Home address", type: "ADDRESS", filled: false, isRequired: false, options: [],
      systemKey: "HOME_ADDRESS" as const, value: { city: "Vilnius", line2: "Flat 4" }, countryGivesHolidays: true,
    };
    const phone = { id: "phone", name: "Phone", type: "PHONE", filled: false, isRequired: false, options: [] };
    const asked = (over: Partial<Task> = {}) => aTask({
      kind: "FILL_FIELDS", title: "Add your home address", canComplete: true, processId: null, processType: null,
      source: "HOME_ADDRESS", fields: [address], ...over,
    });
    const save = updateUserAction as jest.Mock;

    beforeEach(() => save.mockReset().mockResolvedValue({ status: "SUCCESS" }));

    it("is asked with nothing above the title, and is not saved without a country", () => {
      open(asked());
      expect(screen.queryByText("Onboarding")).not.toBeInTheDocument();
      expect(screen.getByLabelText("City")).toHaveValue("Vilnius");
      fireEvent.click(screen.getByRole("button", { name: "Save and mark done" }));
      expect(screen.getByRole("alert")).toHaveTextContent("Pick a country");
      expect(save).not.toHaveBeenCalled();
    });

    it("saves the whole address, the parts given before included", async () => {
      const handlers = open(asked());
      const country = screen.getByLabelText("Country");
      fireEvent.focus(country);
      fireEvent.click(country);
      fireEvent.change(country, { target: { value: "Lithuania" } });
      fireEvent.click(screen.getByRole("option", { name: "Lithuania" }));
      fireEvent.click(screen.getByRole("button", { name: "Save and mark done" }));
      await waitFor(() => expect(handlers.onClose).toHaveBeenCalled());
      expect(save).toHaveBeenCalledWith({
        userId: "anna", attributes: { home: [{ city: "Vilnius", line2: "Flat 4", country: "LT" }] },
      });
    });

    it("leads the other fields as a group of its own", () => {
      open(asked({ fields: [phone, address] }));
      const group = screen.getByRole("group", { name: "Home address" });
      expect(group.compareDocumentPosition(screen.getByLabelText(/^Phone/))).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    });

    it("sends whoever cannot read the address to the profile", () => {
      open(asked({ fields: [{ ...address, value: null }] }));
      expect(screen.getByRole("link", { name: /profile/i })).toBeInTheDocument();
      expect(screen.queryByLabelText("Country")).not.toBeInTheDocument();
    });
  });

  describe("optional fields", () => {
    const save = updateUserAction as jest.Mock;
    const nickname = { id: "nick", name: "Nickname", type: "TEXT", filled: false, isRequired: false, options: [] };
    beforeEach(() => save.mockReset().mockResolvedValue({ status: "SUCCESS" }));

    it("may stay blank: the task is marked done with nothing to save", async () => {
      const handlers = open(aTask({ kind: "FILL_FIELDS", canComplete: true, fields: [nickname] }));
      fireEvent.click(screen.getByRole("button", { name: "Save and mark done" }));
      await waitFor(() => expect(handlers.onComplete).toHaveBeenCalled());
      expect(save).not.toHaveBeenCalled();
    });

    it("one that needs approval is saved, and said to be waiting", async () => {
      const handlers = open(aTask({ kind: "FILL_FIELDS", canComplete: true, fields: [{ ...nickname, asks: true }] }));
      fireEvent.change(screen.getByLabelText("Nickname"), { target: { value: "Ann" } });
      fireEvent.click(screen.getByRole("button", { name: "Save and mark done" }));
      await waitFor(() => expect(handlers.onClose).toHaveBeenCalled());
      expect(save).toHaveBeenCalledWith({ userId: "anna", attributes: { nick: "Ann" } });
      expect(showSuccess).toHaveBeenCalledWith("Saved. Nickname is waiting for approval");
    });

    it("a required one still has to be given", () => {
      const handlers = open(aTask({ kind: "FILL_FIELDS", canComplete: true, fields: [{ ...nickname, isRequired: true }] }));
      fireEvent.click(screen.getByRole("button", { name: "Save and mark done" }));
      expect(screen.getByRole("alert")).toHaveTextContent("Fill this in");
      expect(handlers.onComplete).not.toHaveBeenCalled();
    });
  });

  it("says that whoever has the task is blocked", () => {
    open(aTask({ assignee: { id: "peter", name: "Peter Clark", blocked: true } }), { can: { moveDue: true, reassign: true, cancel: true } });
    expect(screen.getByText("Account blocked")).toBeInTheDocument();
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
