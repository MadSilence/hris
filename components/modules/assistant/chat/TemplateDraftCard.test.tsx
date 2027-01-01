import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { saveTemplateAction } from "@/components/modules/lifecycle/actions/lifecycleActions";
import type { AnswerBlock } from "@/models/assistant";
import { TemplateDraftCard } from "./TemplateDraftCard";

const push = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
jest.mock("@/components/modules/lifecycle/actions/lifecycleActions", () => ({ saveTemplateAction: jest.fn() }));
jest.mock("@/components/modules/lifecycle/hooks", () => ({ useInvalidateLifecycle: () => jest.fn() }));

const save = saveTemplateAction as jest.Mock;

type TemplateBlock = Extract<AnswerBlock, { kind: "templateDraft" }>;
type Task = TemplateBlock["template"]["tasks"][number];
const task = (title: string, day: number, who: Task["who"], team: string | null = null): Task => ({
  title, day, who, team, kind: "TODO", description: null,
});
const block = (patch: Partial<TemplateBlock> = {}): TemplateBlock => ({
  kind: "templateDraft",
  id: "b1",
  state: "draft",
  template: {
    type: "ONBOARDING",
    name: "Onboarding · Engineering",
    description: null,
    tasks: [
      task("Send the contract", -5, "OTHER", "HR"),
      task("Order a laptop", -5, "OTHER", "IT"),
      task("Show around", 0, "BUDDY"),
      task("Set up the laptop", 0, "NEW_PERSON"),
      task("Walk through the codebase", 2, "BUDDY"),
      task("Ship a change", 4, "NEW_PERSON"),
      task("Check-in with the manager", 30, "MANAGER"),
    ],
  },
  ...patch,
});

describe("TemplateDraftCard", () => {
  beforeEach(() => {
    push.mockReset();
    save.mockReset();
  });

  it("draws the start date, the stages with their task counts, and who does them", () => {
    render(<TemplateDraftCard block={block()} onChange={jest.fn()} />);
    expect(screen.getByText("Onboarding")).toHaveClass("bg-status-approved-bg", "text-status-approved-text");
    expect(screen.getByText("Draft")).toBeInTheDocument();
    const nodes = within(screen.getByRole("list", { name: "The template’s stages" })).getAllByRole("listitem");
    expect(nodes.map((n) => n.textContent)).toEqual([
      "Start date",
      "Before day 1· 2 tasks",
      "Day 1· 2 tasks",
      "First week· 2 tasks",
      "Day 30· Check-in with the manager",
    ]);
    expect(screen.getByText(/^7 tasks · 30 days · HR, IT, the manager,? and a mentor$/)).toBeInTheDocument();
  });

  it("creates the template only on Open in editor, keeps the unnamed doer in words, and opens it", async () => {
    save.mockResolvedValue({ status: ActionStatus.SUCCESS, data: { id: "t1", name: "Onboarding · Engineering" } });
    const onChange = jest.fn();
    render(<TemplateDraftCard block={block()} onChange={onChange} />);
    expect(save).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Open in editor" }));
    await waitFor(() => expect(push).toHaveBeenCalledWith("/processes/templates/t1"));
    const { id, body } = save.mock.calls[0][0];
    expect(id).toBeNull();
    expect(body.items[0]).toEqual({
      kind: "TODO", title: "Send the contract", description: "HR", dueKind: "OFFSET", offsetDays: -5,
      assigneeKind: "SPECIFIC_USER", assigneeUserId: null, config: null, draft: true,
    });
    expect(body.items[2]).toMatchObject({ assigneeKind: "MENTOR", offsetDays: 0 });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ state: "opened", templateId: "t1" }));
  });

  it("numbers a name that is taken", async () => {
    save
      .mockResolvedValueOnce({ status: ActionStatus.ERROR, code: "LC00003", errorMessage: "Taken" })
      .mockResolvedValueOnce({ status: ActionStatus.SUCCESS, data: { id: "t2", name: "Onboarding · Engineering (2)" } });
    render(<TemplateDraftCard block={block()} onChange={jest.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Open in editor" }));
    await waitFor(() => expect(push).toHaveBeenCalledWith("/processes/templates/t2"));
    expect(save.mock.calls[1][0].body.name).toBe("Onboarding · Engineering (2)");
  });

  it("stays a draft with the reason when it is refused", async () => {
    save.mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "You can’t do that." });
    const onChange = jest.fn();
    const { rerender } = render(<TemplateDraftCard block={block()} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Open in editor" }));
    await waitFor(() => expect(onChange).toHaveBeenCalled());
    expect(push).not.toHaveBeenCalled();
    rerender(<TemplateDraftCard block={onChange.mock.calls[0][0]} onChange={onChange} />);
    expect(screen.getByText("You can’t do that.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open in editor" })).toBeInTheDocument();
  });

  it("reads Saved with Open alone once it was opened, and folds into a line when dismissed", () => {
    const { rerender } = render(<TemplateDraftCard block={block({ state: "opened", templateId: "t1" })} onChange={jest.fn()} />);
    expect(screen.getByText("Saved")).toBeInTheDocument();
    expect(screen.getAllByRole("button").map((b) => b.textContent)).toEqual(["Open"]);
    rerender(<TemplateDraftCard block={block({ state: "dismissed" })} onChange={jest.fn()} />);
    expect(screen.getByText("Onboarding · Engineering · dismissed")).toBeInTheDocument();
  });
});
