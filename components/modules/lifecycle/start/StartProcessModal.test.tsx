import * as React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { StartProcessModal } from "./StartProcessModal";
import { ActionStatus } from "@/components/models/ActionStatus";
import { previewStartAction, startProcessAction } from "@/components/modules/lifecycle/actions/lifecycleActions";
import { useLifecycleTemplates } from "@/components/modules/lifecycle/hooks";
import type { StartPreview } from "@/models/lifecycle";

const push = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
jest.mock("@/components/modules/lifecycle/actions/lifecycleActions");
jest.mock("@/components/modules/lifecycle/hooks", () => ({
  useLifecycleTemplates: jest.fn(),
  useInvalidateLifecycle: () => jest.fn(),
}));
jest.mock("@/components/modules/settings/shared/UserPickerField/UserPickerField", () => ({
  UserPickerField: ({ onChange }: { onChange: (u: { id: string; firstName: string }) => void }) => (
    <button type="button" onClick={() => onChange({ id: "u-new", firstName: "Grace" })}>Pick Person</button>
  ),
}));
jest.mock("@/components/ui/SearchableSelect", () => ({
  SearchableSelect: ({ onChange }: { onChange: (v: string | null) => void }) => (
    <button type="button" onClick={() => onChange("t1")}>Choose Template</button>
  ),
}));

const preview: StartPreview = {
  type: "PREBOARDING",
  confidential: false,
  target: { id: "p1", name: "Alan Turing" },
  templateId: "t1",
  templateName: "Standard",
  anchorDate: "2026-10-14",
  hireDateRequired: false,
  emailRequired: false,
  manager: { id: "m1", name: "Ada Lovelace" },
  managerProblem: null,
  tasks: [
    {
      templateItemId: "i1", position: 0, kind: "TODO", title: "Say hello", description: null,
      dueKind: "OFFSET", offsetDays: -7, dueDate: "2026-10-07", assigneeKind: "TARGET",
      assigneeUserId: "p1", assigneeName: "Alan Turing", assigneeProblem: null, config: {}, waitsFor: [], accessProblem: null,
    },
    {
      templateItemId: "i2", position: 1, kind: "TODO", title: "Welcome call", description: null,
      dueKind: "OFFSET", offsetDays: 1, dueDate: "2026-10-15", assigneeKind: "SPECIFIC_USER",
      assigneeUserId: "gone", assigneeName: "Old Colleague", assigneeProblem: "LEFT", config: {}, waitsFor: [], accessProblem: null,
    },
  ],
};

beforeEach(() => {
  jest.clearAllMocks();
  (useLifecycleTemplates as jest.Mock).mockReturnValue({
    data: [{ id: "t1", type: "PREBOARDING", name: "Standard", description: null, taskCount: 2, archivedAt: null, updatedAt: "", hasProblems: true }],
  });
  (previewStartAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS, data: preview });
  (startProcessAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS, data: { id: "proc1" } });
});

const openReview = async () => {
  render(
    <StartProcessModal open type="PREBOARDING" userId="p1" fullName="Alan Turing"
      lineManager={{ id: "m1", name: "Ada Lovelace" }} onCloseAction={jest.fn()} />,
  );
  fireEvent.click(screen.getByText("Choose Template"));
  fireEvent.click(screen.getByRole("button", { name: "Review tasks" }));
  await screen.findByText("Welcome call");
};

describe("StartProcessModal", () => {
  it("flags a task named for somebody who left and will not start until it is resolved", async () => {
    await openReview();

    expect(screen.getByText(/Old Colleague: Has left the company/)).toBeInTheDocument();
    // Start stays pressable: pressed, it says what is left and starts nothing.
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    expect(screen.getByText("Choose who does each task marked above, or remove it")).toBeInTheDocument();
    expect(startProcessAction).not.toHaveBeenCalled();
  });

  it("starts with the correction made in the summary", async () => {
    await openReview();

    fireEvent.click(screen.getAllByText("Pick Person").at(-1)!);
    fireEvent.click(screen.getByRole("button", { name: "Start" }));

    await waitFor(() => expect(startProcessAction).toHaveBeenCalled());
    const body = (startProcessAction as jest.Mock).mock.calls[0][0].body;
    expect(body.items).toEqual([
      expect.objectContaining({ templateItemId: "i2", removed: false, assigneeKind: "SPECIFIC_USER", assigneeUserId: "u-new" }),
    ]);
    await waitFor(() => expect(push).toHaveBeenCalledWith("/processes/proc1"));
  });

  it("names every task by its title, with its kind beside", async () => {
    await openReview();

    const rows = screen.getAllByRole("listitem");
    expect(rows[0]).toHaveTextContent("Say hello");
    expect(rows[0]).toHaveTextContent("To-do");
    expect(rows[1]).toHaveTextContent("Welcome call");
  });

  it("renames a task on request and starts with the new title", async () => {
    await openReview();

    fireEvent.click(screen.getAllByRole("button", { name: "Rename task" })[0]);
    fireEvent.change(screen.getByLabelText("Task title"), { target: { value: "Say hi" } });
    fireEvent.keyDown(screen.getByLabelText("Task title"), { key: "Enter" });
    expect(screen.getByText("Say hi")).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("button", { name: "Remove task" })[1]);
    fireEvent.click(screen.getByRole("button", { name: "Start" }));

    await waitFor(() => expect(startProcessAction).toHaveBeenCalled());
    const body = (startProcessAction as jest.Mock).mock.calls[0][0].body;
    expect(body.items).toEqual(expect.arrayContaining([expect.objectContaining({ templateItemId: "i1", title: "Say hi" })]));
  });

  it("can remove the task instead", async () => {
    await openReview();

    fireEvent.click(screen.getAllByRole("button", { name: "Remove task" })[1]);
    fireEvent.click(screen.getByRole("button", { name: "Start" }));

    await waitFor(() => expect(startProcessAction).toHaveBeenCalled());
    const body = (startProcessAction as jest.Mock).mock.calls[0][0].body;
    expect(body.items).toEqual([expect.objectContaining({ templateItemId: "i2", removed: true })]);
  });
});
