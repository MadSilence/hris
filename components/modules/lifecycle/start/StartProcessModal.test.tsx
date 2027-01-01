import * as React from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";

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
jest.mock("@/components/hooks/useUser/useUser", () => ({
  useUser: (id: string) => ({
    data: id
      ? {
        id, firstName: "Sophie", lastName: "Turner", avatarUrl: null, pronouns: "SHE", accountStatus: "INVITED",
        hireDate: "2999-12-24", manager: { id: "m1", name: "John Davis" },
      }
      : undefined,
  }),
}));
// End employment is its own window, tested on its own: here it only says it is open and saves.
jest.mock("@/components/modules/organization/modules/profile/components/Employment/EndEmploymentWindow", () => ({
  EndEmploymentWindow: ({ open, onCloseAction, onSavedAction }: { open: boolean; onCloseAction: () => void; onSavedAction?: () => void }) =>
    open ? (
      <div role="dialog" aria-label="End employment">
        <button type="button" onClick={() => { onCloseAction(); onSavedAction?.(); }}>Save</button>
      </div>
    ) : null,
}));
// The directory search is not under test: each menu offers one person. What it was asked to search is kept.
type MenuProps = {
  trigger: React.ReactElement;
  onPick: (p: { id: string; firstName: string }, row: object) => void;
  segment?: { includeInactive?: boolean; drafts?: string };
  shows?: (u: { status?: string }) => boolean;
};
const menus: MenuProps[] = [];
jest.mock("@/components/modules/tasks/components/PersonMenu", () => ({
  PersonMenu: (props: MenuProps) => {
    menus.push(props);
    const { trigger, onPick } = props;
    return (
    <span>
      {trigger}
      <button type="button" onClick={() => onPick({ id: "u-new", firstName: "Grace" }, {})}>Pick Grace</button>
    </span>
    );
  },
}));
// A menu's options as plain buttons: Radix menus do not open under jsdom's pointer events.
jest.mock("@/components/desact/choice-menu", () => ({
  ChoiceMenu: ({ trigger, options, onChange }: { trigger: React.ReactElement; options: { value: string; label: React.ReactNode }[]; onChange: (v: string) => void }) => (
    <span>
      {trigger}
      {options.map((o) => <button key={o.value} type="button" onClick={() => onChange(o.value)}>{o.label}</button>)}
    </span>
  ),
}));

jest.mock("@/components/hooks/useReferenceOptions", () => ({ useReferenceOptions: () => ({ options: [{ id: "o1", label: "Berlin" }] }) }));
jest.mock("@/components/ui/SearchableSelect", () => ({
  SearchableSelect: ({ onChange, ...props }: { onChange: (v: string | null) => void; "aria-label"?: string }) => (
    <button type="button" aria-label={props["aria-label"]} onClick={() => onChange("o1")} />
  ),
}));

const preview = (over: Partial<StartPreview> = {}): StartPreview => ({
  type: "ONBOARDING",
  target: { id: "p1", name: "Sophie Turner" },
  templateId: "t1",
  templateName: "Standard",
  anchorDate: "2026-12-24",
  hireDateRequired: false,
  emailRequired: false,
  manager: { id: "m1", name: "John Davis" },
  managerProblem: null,
  mentorTaskCount: 0,
  tasks: [
    {
      templateItemId: "i1", position: 0, kind: "TODO", title: "Fill in your details", description: null,
      dueKind: "OFFSET", offsetDays: -7, dueDate: "2026-12-17", assigneeKind: "TARGET",
      assigneeUserId: "p1", assigneeName: "Sophie Turner", assigneeProblem: null, config: {}, waitsFor: [], accessProblem: null,
    },
    {
      templateItemId: "i2", position: 1, kind: "TODO", title: "Order a laptop", description: null,
      dueKind: "OFFSET", offsetDays: -3, dueDate: "2026-12-21", assigneeKind: "SPECIFIC_USER",
      assigneeUserId: "gone", assigneeName: "Peter Clark", assigneeProblem: "LEFT", config: {}, waitsFor: [], accessProblem: null,
    },
  ],
  ...over,
});

const healthy = () => preview({ tasks: preview().tasks.slice(0, 1) });

beforeEach(() => {
  jest.clearAllMocks();
  (useLifecycleTemplates as jest.Mock).mockReturnValue({
    data: [{ id: "t1", type: "ONBOARDING", name: "Onboarding essentials", description: null, taskCount: 2, archivedAt: null, updatedAt: "", hasProblems: true, dayOffsets: [] }],
    isLoading: false,
  });
  (previewStartAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS, data: preview() });
  (startProcessAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS, data: { id: "proc1" } });
});

const openWindow = async () => {
  render(<StartProcessModal open type="ONBOARDING" userId="p1" onCloseAction={jest.fn()} />);
  await screen.findByText("Before start");
};

const startButton = () => screen.getByRole("button", { name: "Start onboarding" });
const sent = () => (startProcessAction as jest.Mock).mock.calls[0][0].body;

describe("StartProcessModal", () => {
  it("names the tasks whose form is not finished and still starts", async () => {
    const tasks = healthy().tasks.map((task) => ({ ...task, title: "First week", accessProblem: "FORM_NOT_READY" as const }));
    (previewStartAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS, data: preview({ tasks }) });
    await openWindow();
    expect(screen.getByText("A form isn’t finished")).toBeInTheDocument();
    expect(screen.getByText("You can start now. “First week” gets its form once it is finished on the Forms page.")).toBeInTheDocument();
    fireEvent.click(startButton());
    await waitFor(() => expect(startProcessAction).toHaveBeenCalled());
  });

  it("searches joiners who have not started yet, and never offers somebody who left", async () => {
    menus.length = 0;
    render(<StartProcessModal open type="ONBOARDING" onCloseAction={jest.fn()} />);
    const person = await waitFor(() => {
      const m = menus.find((x) => x.shows);
      if (!m) throw new Error("no person search");
      return m;
    });
    expect(person.segment).toMatchObject({ includeInactive: true, drafts: "INCLUDE" });
    expect(person.shows?.({ status: "PROSPECTIVE" })).toBe(true);
    expect(person.shows?.({ status: "TERMINATED" })).toBe(false);
  });

  it("opens on the person's template, line manager and phases, and says the person has no account yet", async () => {
    await openWindow();
    expect(screen.getByRole("heading", { name: "Start a process" })).toBeInTheDocument();
    expect(screen.getByText(/· line manager/)).toBeInTheDocument();
    expect(screen.getByText(/Sophie hasn’t logged in yet. Her tasks before the first day/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Before start/ }));
    expect(screen.getByTestId("phase-tasks")).toHaveTextContent("Fill in your details");
  });

  it("will not start while a task needs somebody, and says so under the card", async () => {
    await openWindow();
    expect(screen.getByText("1 task needs somebody")).toBeInTheDocument();
    expect(screen.getByText("Order a laptop — Peter Clark has left the company.")).toBeInTheDocument();
    fireEvent.click(startButton());
    expect(screen.getByText("Choose who does the task, or remove it")).toBeInTheDocument();
    expect(startProcessAction).not.toHaveBeenCalled();
  });

  it("starts with the person chosen for it, then opens the process", async () => {
    await openWindow();
    fireEvent.click(within(screen.getByTestId("needs-somebody")).getByText("Pick Grace"));
    fireEvent.click(startButton());
    await waitFor(() => expect(startProcessAction).toHaveBeenCalled());
    expect(sent().items).toEqual([
      expect.objectContaining({ templateItemId: "i2", removed: false, assigneeKind: "SPECIFIC_USER", assigneeUserId: "u-new" }),
    ]);
    await waitFor(() => expect(push).toHaveBeenCalledWith("/processes/proc1"));
  });

  it("asks for the fields the welcome message lacks, requires none, and sends what was picked", async () => {
    (previewStartAction as jest.Mock).mockResolvedValue({
      status: ActionStatus.SUCCESS, data: { ...healthy(), emptyFields: ["office", "jobTitle", "managerName"] },
    });
    await openWindow();
    expect(screen.getByText("The welcome message uses these. You can fill them in later.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Department" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Office" }));
    fireEvent.click(startButton());
    await waitFor(() => expect(startProcessAction).toHaveBeenCalled());
    expect(sent().profile).toEqual({ jobId: null, departmentId: null, officeId: "o1", managerId: null });
    expect((previewStartAction as jest.Mock).mock.calls.every(([call]) => call.body.profile === null)).toBe(true);
  });

  it("sends nothing for the profile when nothing was asked for", async () => {
    (previewStartAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS, data: healthy() });
    await openWindow();
    fireEvent.click(startButton());
    await waitFor(() => expect(startProcessAction).toHaveBeenCalled());
    expect(sent().profile).toBeNull();
  });

  it("can remove the task instead", async () => {
    await openWindow();
    fireEvent.click(screen.getByRole("button", { name: "Remove the task" }));
    fireEvent.click(startButton());
    await waitFor(() => expect(startProcessAction).toHaveBeenCalled());
    expect(sent().items).toEqual([expect.objectContaining({ templateItemId: "i2", removed: true })]);
  });

  describe("with no mentor while the template has tasks for one", () => {
    beforeEach(() => {
      (previewStartAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS, data: { ...healthy(), mentorTaskCount: 2 } });
    });

    it("asks once what becomes of them, giving them to the manager by default", async () => {
      await openWindow();
      fireEvent.click(startButton());
      expect(screen.getByText("No mentor picked. The template has 2 tasks for a mentor.")).toBeInTheDocument();
      expect(startProcessAction).not.toHaveBeenCalled();

      fireEvent.click(startButton());
      await waitFor(() => expect(startProcessAction).toHaveBeenCalled());
      expect(sent()).toEqual(expect.objectContaining({ mentorUserId: null, mentorTasks: "GIVE_TO_MANAGER" }));
    });

    it("leaves them out when that is picked", async () => {
      await openWindow();
      fireEvent.click(startButton());
      fireEvent.click(screen.getByRole("button", { name: "Don’t add them" }));
      fireEvent.click(startButton());
      await waitFor(() => expect(startProcessAction).toHaveBeenCalled());
      expect(sent().mentorTasks).toBe("LEAVE_OUT");
    });
  });

  it("starts at once with no mentor when the template has no tasks for one", async () => {
    (previewStartAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS, data: healthy() });
    await openWindow();
    fireEvent.click(startButton());
    await waitFor(() => expect(startProcessAction).toHaveBeenCalled());
    expect(screen.queryByText(/No mentor picked/)).not.toBeInTheDocument();
  });

  it("keeps the date and email fields once filled in, although the preview then stops asking for them", async () => {
    (previewStartAction as jest.Mock).mockImplementation(({ body }: { body: { email: string | null; hireDate: string | null } }) =>
      Promise.resolve({ status: ActionStatus.SUCCESS, data: { ...healthy(), emailRequired: !body.email, hireDateRequired: !body.hireDate } }),
    );
    await openWindow();
    fireEvent.change(await screen.findByPlaceholderText("name@example.com"), { target: { value: "sophie@example.com" } });
    const date = screen.getByLabelText(/Start date/);
    fireEvent.change(date, { target: { value: "28/12/2026" } });
    fireEvent.keyDown(date, { key: "Enter" });
    fireEvent.blur(date);
    await waitFor(() => expect(previewStartAction).toHaveBeenLastCalledWith(
      expect.objectContaining({ body: expect.objectContaining({ email: "sophie@example.com", hireDate: expect.any(String) }) }),
    ));
    // The last preview's answer has to land before the fields are looked at.
    await act(async () => {});
    expect(screen.getByPlaceholderText("name@example.com")).toHaveValue("sophie@example.com");
    expect(screen.getByLabelText(/Start date/)).toBeInTheDocument();
  });

  it("asks for the last day in End employment over the window, then starts the offboarding by itself", async () => {
    (previewStartAction as jest.Mock).mockResolvedValue({
      status: ActionStatus.ERROR, code: "LC00050", errorMessage: "End this person's employment before starting an offboarding.",
    });
    render(<StartProcessModal open type="OFFBOARDING" userId="p1" onCloseAction={jest.fn()} />);
    await waitFor(() => expect(previewStartAction).toHaveBeenCalled());
    expect(screen.queryByText(/Last day/)).not.toBeInTheDocument();

    fireEvent.click(await screen.findByRole("button", { name: "Start offboarding" }));
    expect(startProcessAction).not.toHaveBeenCalled();
    fireEvent.click(within(screen.getByRole("dialog", { name: "End employment", hidden: true })).getByRole("button", { name: "Save", hidden: true }));

    await waitFor(() => expect(startProcessAction).toHaveBeenCalledTimes(1));
    expect(sent()).toMatchObject({ type: "OFFBOARDING", templateId: "t1", lastDay: null });
    await waitFor(() => expect(push).toHaveBeenCalledWith("/processes/proc1"));
  });

  it("says why nothing can start and offers only Cancel", async () => {
    (previewStartAction as jest.Mock).mockResolvedValue({
      status: ActionStatus.ERROR, code: "LC00011", errorMessage: "This person already has an onboarding in progress.",
    });
    render(<StartProcessModal open type="ONBOARDING" userId="p1" onCloseAction={jest.fn()} />);
    expect(await screen.findByText("This person already has an onboarding in progress.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Start onboarding" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
  });
});

describe("Start before the plan is there", () => {
  const held = () => {
    let answer: (plan: StartPreview) => void = () => {};
    (previewStartAction as jest.Mock).mockReturnValue(
      new Promise((resolve) => { answer = (data) => resolve({ status: ActionStatus.SUCCESS, data }); }),
    );
    return (plan: StartPreview) => act(async () => answer(plan));
  };
  const openNow = () => act(async () => {
    render(<StartProcessModal open type="ONBOARDING" userId="p1" onCloseAction={jest.fn()} />);
  });
  const press = () => act(async () => { fireEvent.click(startButton()); });

  it("waits for the plan, then asks what the plan needs", async () => {
    const answer = held();
    await openNow();
    await press();
    expect(startProcessAction).not.toHaveBeenCalled();
    await answer(preview());
    expect(screen.getByText("Choose who does the task, or remove it")).toBeInTheDocument();
    expect(startProcessAction).not.toHaveBeenCalled();
  });

  it("asks what becomes of the mentor's tasks before it starts", async () => {
    const answer = held();
    await openNow();
    await press();
    await answer({ ...healthy(), mentorTaskCount: 2 });
    expect(startProcessAction).not.toHaveBeenCalled();
    expect(screen.getByText("No mentor picked. The template has 2 tasks for a mentor.")).toBeInTheDocument();
  });

  it("goes on by itself when the plan needs nothing", async () => {
    const answer = held();
    await openNow();
    await press();
    await answer(healthy());
    expect(startProcessAction).toHaveBeenCalledTimes(1);
  });

  it("shows a plan that failed with Try again, and nothing of it once the plan is there", async () => {
    (previewStartAction as jest.Mock).mockRejectedValueOnce(new TypeError("Failed to fetch"));
    await openNow();
    expect(screen.getByText(/We couldn’t reach the server/)).toBeInTheDocument();
    (previewStartAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS, data: healthy() });
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Try again" })); });
    expect(await screen.findByText("Before start")).toBeInTheDocument();
    expect(screen.queryByText(/We couldn’t reach the server/)).not.toBeInTheDocument();
  });

  it("asks for a failed plan again when Start is pressed", async () => {
    (previewStartAction as jest.Mock).mockRejectedValueOnce(new TypeError("Failed to fetch"));
    await openNow();
    (previewStartAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS, data: healthy() });
    await press();
    expect(startProcessAction).toHaveBeenCalledTimes(1);
  });
});
