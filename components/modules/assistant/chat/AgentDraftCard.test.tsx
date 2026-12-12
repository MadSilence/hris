import * as React from "react";
import { render, screen } from "@testing-library/react";
import type { AnswerBlock } from "../model/types";
import { AgentDraftCard } from "./AgentDraftCard";

jest.mock("../store/agentStore", () => ({ useAgents: () => ({ store: null }) }));

type AgentBlock = Extract<AnswerBlock, { kind: "agent" }>;
const block = (patch: Partial<AgentBlock> = {}): AgentBlock => ({
  kind: "agent",
  id: "b1",
  agent: { name: "Contract end alerts", watches: "Contract end dates", tellsWhen: "Two weeks before", tellsIn: ["inbox"] },
  state: "on",
  version: 1,
  ...patch,
});

describe("AgentDraftCard once on", () => {
  it("opens the agent it became, on its own page", () => {
    render(<AgentDraftCard block={block({ agentId: "a-1" })} onChange={jest.fn()} onTestRun={jest.fn()} />);
    expect(screen.getByRole("link", { name: /Open in Agents & flows/ })).toHaveAttribute("href", "/automations/agents/a-1");
  });

  it("falls back to the list when the agent is not known", () => {
    render(<AgentDraftCard block={block()} onChange={jest.fn()} onTestRun={jest.fn()} />);
    expect(screen.getByRole("link", { name: /Open in Agents & flows/ })).toHaveAttribute("href", "/automations");
  });
});
