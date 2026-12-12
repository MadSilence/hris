import * as React from "react";
import { render, screen } from "@testing-library/react";
import type { Task } from "@/models/lifecycle";
import { TaskDialog } from "./TaskDialog";

jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn(), showActionError: jest.fn(), showError: jest.fn() }));

const kenji = { id: "kenji", name: "Kenji Suzuki", firstName: "Kenji" };

const laptop = (confidential: boolean) =>
  ({
    id: "t1", kind: "TODO", title: "Return the laptop", description: null, status: "OPEN", dueKind: "OFFSET",
    dueDate: "2026-12-28", dueReached: false, subject: kenji, assigneeKind: "TARGET", assignee: kenji,
    processId: "p1", processType: "OFFBOARDING", fields: null, category: null, completedAt: null, waitingFor: [],
    materials: [], questions: null, commentCount: 0, canComplete: true, confidential,
  }) as unknown as Task;

const open = (task: Task) =>
  render(<TaskDialog task={task} today="2026-12-12" viewerId="kenji" onClose={jest.fn()}
    onComplete={jest.fn().mockResolvedValue(true)} onChanged={jest.fn().mockResolvedValue(undefined)} />);

describe("TaskDialog", () => {
  it("tells whoever opens a task of an unannounced termination to keep it to themselves", () => {
    open(laptop(true));
    expect(screen.getByText(/This offboarding is confidential/)).toBeInTheDocument();
  });

  it("says nothing of the kind once the termination is announced", () => {
    open(laptop(false));
    expect(screen.getByText("Return the laptop")).toBeInTheDocument();
    expect(screen.queryByText(/This offboarding is confidential/)).not.toBeInTheDocument();
  });
});
