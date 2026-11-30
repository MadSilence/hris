import * as React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AddTaskDialog, validateAddTask } from "./AddTaskDialog";
import { createTaskAction } from "@/components/modules/lifecycle/actions/lifecycleActions";
import { ActionStatus } from "@/components/models/ActionStatus";

jest.mock("@/components/modules/lifecycle/actions/lifecycleActions");
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn(), showActionError: jest.fn(), showError: jest.fn() }));
// The directory search behind the person field is not what is under test: a field that shows whom it holds.
jest.mock("@/components/modules/settings/shared/UserPickerField/UserPickerField", () => ({
  // As the real field writes it: first and last name.
  UserPickerField: ({
    id,
    value,
    placeholder,
  }: {
    id?: string;
    value: { firstName?: string | null; lastName?: string | null } | null;
    placeholder?: string;
  }) => (
    <button type="button" id={id}>
      {value ? `${value.firstName ?? ""} ${value.lastName ?? ""}`.trim() : placeholder}
    </button>
  ),
}));

const emma = { id: "emma", name: "Emma Brown", firstName: "Emma" };
const anna = { id: "anna", name: "Anna Miller", firstName: "Anna" };

const words = { title: "Write what needs to be done", due: "Pick a due date", about: "Pick a person" };

describe("validateAddTask", () => {
  it("asks for every empty field at once", () => {
    expect(validateAddTask({ title: "  ", subject: null, dueDate: "" }, words)).toEqual({
      title: words.title,
      subjectUserId: words.about,
      dueDate: words.due,
    });
  });

  it("has nothing to say when all three are given", () => {
    expect(validateAddTask({ title: "Order flowers", subject: { id: "anna" }, dueDate: "2026-11-27" }, words)).toEqual({});
  });
});

describe("AddTaskDialog", () => {
  beforeEach(() => {
    jest.mocked(createTaskAction).mockResolvedValue({ status: ActionStatus.SUCCESS, data: { id: "t9" } });
  });

  it("on a profile: titled for the person, Anna doing it by default", () => {
    render(<AddTaskDialog open onClose={jest.fn()} onAdded={jest.fn()} viewer={emma} subject={anna} />);
    expect(screen.getByRole("heading", { name: "Add a task for Anna" })).toBeInTheDocument();
    expect(screen.getByText("Who does it")).toBeInTheDocument();
    expect(screen.getByLabelText("Who does it")).toHaveTextContent("Anna Miller");
    expect(screen.queryByText("About")).not.toBeInTheDocument();
  });

  it("on one's own profile: Task and Due only (TO2)", () => {
    render(<AddTaskDialog open own onClose={jest.fn()} onAdded={jest.fn()} viewer={anna} />);
    expect(screen.getByRole("heading", { name: "Add a task" })).toBeInTheDocument();
    expect(screen.queryByText("Who does it")).not.toBeInTheDocument();
    expect(screen.queryByText("About")).not.toBeInTheDocument();
  });

  it("on the page: asks About, the reader doing it by default (TP4)", () => {
    render(<AddTaskDialog open onClose={jest.fn()} onAdded={jest.fn()} viewer={emma} />);
    expect(screen.getByText("About")).toBeInTheDocument();
    expect(screen.getByText("The task shows on this person’s profile.")).toBeInTheDocument();
    expect(screen.getByLabelText("Who does it")).toHaveTextContent("Emma Brown (you)");
  });

  it("never disables Add task: pressed empty, every field says how to fix it and nothing is sent (TN2)", async () => {
    render(<AddTaskDialog open onClose={jest.fn()} onAdded={jest.fn()} viewer={emma} subject={anna} />);
    fireEvent.click(screen.getByRole("button", { name: "Add task" }));
    expect(await screen.findByText("Write what needs to be done")).toBeInTheDocument();
    expect(screen.getByText("Pick a due date")).toBeInTheDocument();
    expect(createTaskAction).not.toHaveBeenCalled();
  });

  it("sends the task about the person, done by them, and says it was added", async () => {
    const onAdded = jest.fn();
    const onClose = jest.fn();
    render(<AddTaskDialog open onClose={onClose} onAdded={onAdded} viewer={emma} subject={anna} />);
    fireEvent.change(screen.getByLabelText("Task"), { target: { value: "Order the welcome flowers" } });
    const due = screen.getByPlaceholderText("Pick a date");
    fireEvent.change(due, { target: { value: "2026-11-27" } });
    fireEvent.keyDown(due, { key: "Enter" });
    fireEvent.click(screen.getByRole("button", { name: "Add task" }));

    await waitFor(() => expect(createTaskAction).toHaveBeenCalledWith({
      title: "Order the welcome flowers",
      subjectUserId: "anna",
      assigneeUserId: "anna",
      dueDate: "2026-11-27",
    }));
    expect(onAdded).toHaveBeenCalledWith("t9");
    expect(onClose).toHaveBeenCalled();
  });

  it("puts the server's field refusal under its field", async () => {
    jest.mocked(createTaskAction).mockResolvedValue({
      status: ActionStatus.ERROR,
      code: "LC00046",
      errorMessage: "This person cannot be given a task",
      fieldErrors: { assigneeUserId: "This person cannot be given a task" },
    });
    render(<AddTaskDialog open onClose={jest.fn()} onAdded={jest.fn()} viewer={emma} subject={anna} />);
    fireEvent.change(screen.getByLabelText("Task"), { target: { value: "Order flowers" } });
    const due = screen.getByPlaceholderText("Pick a date");
    fireEvent.change(due, { target: { value: "2026-11-27" } });
    fireEvent.keyDown(due, { key: "Enter" });
    fireEvent.click(screen.getByRole("button", { name: "Add task" }));
    expect(await screen.findByText("This person cannot be given a task")).toBeInTheDocument();
  });
});
