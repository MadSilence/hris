import { act, fireEvent, render, screen } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { AnswerBlock } from "@/models/assistant";
import { FlowDraftCard } from "./FlowDraftCard";

const push = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
const create = jest.fn();
jest.mock("@/components/modules/automations/actions/automationActions", () => ({ createAutomationAction: (...args: unknown[]) => create(...args) }));
const automation = jest.fn();
jest.mock("@/components/modules/automations/hooks", () => ({
  useAutomation: (id: string | null) => automation(id),
  useInvalidateAutomations: () => jest.fn(),
}));
jest.mock("@/components/modules/automations/settings", () => ({
  useAutomationWords: () => ({
    triggerTitle: () => "Start date in 7 days",
    stepTitle: (step: { id: string }) => (step.id === "s1" ? "Welcome email" : "Laptop · IT"),
  }),
}));

type FlowBlock = Extract<AnswerBlock, { kind: "flowDraft" }>;
const block = (patch: Partial<FlowBlock> = {}): FlowBlock => ({
  kind: "flowDraft",
  id: "b1",
  name: "Welcome new joiners",
  definition: {
    trigger: { type: "PERSON_HIRED" },
    conditions: { filters: [], excludeUserIds: [] } as unknown as FlowBlock["definition"]["conditions"],
    steps: [
      { id: "s1", type: "SEND_EMAIL" },
      { id: "s2", type: "CREATE_TASK" },
    ] as FlowBlock["definition"]["steps"],
  },
  state: "draft",
  conversationId: "conv-1",
  ...patch,
});

describe("FlowDraftCard", () => {
  beforeEach(() => {
    push.mockReset();
    create.mockReset();
    automation.mockReset().mockReturnValue({ data: undefined });
  });

  it("draws the draft: the label, the name with Draft, the map, Dismiss and Open in editor", () => {
    render(<FlowDraftCard block={block()} onChange={jest.fn()} />);
    expect(screen.getByText("Drafted by AI — review it in the editor")).toBeInTheDocument();
    expect(screen.getByText("Welcome new joiners")).toBeInTheDocument();
    expect(screen.getByText("Draft")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["Start date in 7 days", "Welcome email", "Laptop · IT"]);
    expect(screen.getByRole("button", { name: "Dismiss" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open in editor" })).toBeInTheDocument();
  });

  it("Open in editor creates the flow and opens its editor on this chat", async () => {
    create.mockResolvedValue({ status: ActionStatus.SUCCESS, data: { id: "a1" } });
    const onChange = jest.fn();
    render(<FlowDraftCard block={block()} onChange={onChange} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Open in editor" }));
    });
    expect(create).toHaveBeenCalledWith({ name: "Welcome new joiners", definition: block().definition });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ state: "opened", automationId: "a1" }));
    expect(push).toHaveBeenCalledWith("/automations/a1?chat=conv-1");
  });

  it("a card kept from before, with a proposal long expired, still opens from its own definition", async () => {
    create.mockResolvedValue({ status: ActionStatus.SUCCESS, data: { id: "a2" } });
    const onChange = jest.fn();
    render(<FlowDraftCard block={{ ...block({ state: "failed", failure: "Too old" }), proposalId: "p1" } as FlowBlock} onChange={onChange} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Open in editor|Try again/ }));
    });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ state: "opened", automationId: "a2" }));
  });

  it("once opened, shows the flow as it is now: its name and map, not the draft's", () => {
    automation.mockReturnValue({
      data: { status: "DRAFT", name: "Renamed in the editor", definition: { ...block().definition, trigger: null, steps: [] } },
    });
    render(<FlowDraftCard block={block({ state: "opened", automationId: "a1" })} onChange={jest.fn()} />);
    expect(screen.getByText("Renamed in the editor")).toBeInTheDocument();
    expect(screen.getByText("No trigger yet")).toBeInTheDocument();
    expect(screen.queryByText("Welcome email")).not.toBeInTheDocument();
  });

  it("once turned on, says On and offers only Open", () => {
    automation.mockReturnValue({
      data: { status: "ACTIVE", enabledAt: "2026-12-12T09:05:00", updatedAt: "2026-12-12T11:40:00" },
    });
    render(<FlowDraftCard block={block({ state: "opened", automationId: "a1" })} onChange={jest.fn()} />);
    expect(screen.getByText("On")).toBeInTheDocument();
    // A later edit moves the last change, not the moment it was turned on.
    // The API's moment is UTC; the card shows it on the reader's clock.
    const local = new Date(Date.UTC(2026, 11, 12, 9, 5));
    const hhmm = `${String(local.getHours()).padStart(2, "0")}:${String(local.getMinutes()).padStart(2, "0")}`;
    expect(screen.getByText(new RegExp(`^Turned on .*${hhmm}`))).toBeInTheDocument();
    expect(screen.queryByText("Draft")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Open in editor" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    expect(push).toHaveBeenCalledWith("/automations/a1?chat=conv-1");
  });
});
