import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import type { AnswerBlock } from "../../model/types";
import { readReportDraft } from "@/lib/reportDraftHandoff";
import { ActionCard } from "./ActionCard";

const push = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
const apply = jest.fn();
const dismiss = jest.fn();
jest.mock("../../actions", () => ({
  applyProposalAction: (...args: unknown[]) => apply(...args),
  dismissProposalAction: (...args: unknown[]) => dismiss(...args),
}));

type ChangeBlock = Extract<AnswerBlock, { kind: "change" }>;
const definition = { dataset: "PEOPLE", measures: [{ id: "headcount" }] } as unknown as Extract<
  NonNullable<ChangeBlock["edit"]>,
  { kind: "report" }
>["definition"];
const reportCard = (patch: Partial<ChangeBlock> = {}): ChangeBlock => ({
  kind: "change",
  id: "b1",
  proposalId: "p1",
  changes: [],
  from: "",
  state: "draft",
  verb: "save",
  edit: { kind: "report", name: "Headcount", definition, conversationId: "conv-1" },
  ...patch,
});

describe("ActionCard — a report drafted in the chat", () => {
  beforeEach(() => {
    push.mockReset();
    apply.mockReset();
    dismiss.mockReset();
    sessionStorage.clear();
  });

  it("opens the report editor unsaved instead of saving it", () => {
    const onChange = jest.fn();
    render(<ActionCard block={reportCard()} createdAt={new Date().toISOString()} onChange={onChange} />);

    expect(screen.queryByRole("button", { name: /Save report/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Open in editor/ }));

    expect(apply).not.toHaveBeenCalled();
    expect(dismiss).toHaveBeenCalledWith("p1");
    expect(push).toHaveBeenCalledWith("/reports?draft=p1");
    expect(readReportDraft("p1")).toEqual({ name: "Headcount", definition, conversationId: "conv-1" });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ openedAt: expect.any(String) }));
  });

  it("once opened, offers only to open it again", () => {
    render(<ActionCard block={reportCard({ openedAt: "10:05" })} createdAt={new Date().toISOString()} onChange={jest.fn()} />);

    expect(screen.getByText("Opened in the report editor")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Open again/ }));
    expect(dismiss).not.toHaveBeenCalled();
    expect(push).toHaveBeenCalledWith("/reports?draft=p1");
  });
});
