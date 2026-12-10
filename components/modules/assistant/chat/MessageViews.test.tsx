import { render, screen } from "@testing-library/react";
import { NoddoMessage } from "./MessageViews";
import type { AnswerBlock } from "../model/types";

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }), usePathname: () => "/dashboard" }));
jest.mock("../actions", () => ({ applyProposalAction: jest.fn(), dismissProposalAction: jest.fn() }));

const noddo = (blocks: AnswerBlock[], at = new Date().toISOString()) => (
  <NoddoMessage
    message={{ id: "m1", role: "noddo", at, question: "q", blocks }}
    onBlockChange={jest.fn()}
    onRetry={jest.fn()}
    onSay={jest.fn()}
  />
);

describe("a noddo message", () => {
  it("shows a test run as what the agent would say, marked as sent to no one", () => {
    render(
      <NoddoMessage
        message={{
          id: "m1",
          role: "noddo",
          at: "2026-12-09T10:00:00Z",
          question: "Test run",
          blocks: [
            {
              kind: "testRun",
              agentName: "Team coverage",
              text: "Half of Design will be off 22–26 Dec.",
              people: [{ name: "Anna Smith", what: "Annual leave", when: "Tue 22 – Sat 26 Dec" }],
            },
          ],
        }}
        onBlockChange={jest.fn()}
        onRetry={jest.fn()}
        onSay={jest.fn()}
      />,
    );

    expect(screen.getByText("Test run · nothing was sent to anyone")).toBeInTheDocument();
    expect(screen.getByText("Team coverage")).toBeInTheDocument();
    expect(screen.getByText("Half of Design will be off 22–26 Dec.")).toBeInTheDocument();
    expect(screen.getByText("Anna Smith")).toBeInTheDocument();
  });

  it("offers Copy and Ask again under an answer, and nothing that rates it", () => {
    render(noddo([{ kind: "text", text: "You have **24 days** of Annual leave left." }]));
    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ask again" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /good answer|bad answer/i })).toBeNull();
    expect(screen.getByText("24 days").tagName).toBe("STRONG");
  });

  it("draws a balance from the data, with one link to where it lives", () => {
    render(
      noddo([
        { kind: "text", text: "You have **24 days** of Annual leave left." },
        {
          kind: "data",
          block: {
            kind: "balance",
            rows: [{ name: "Annual leave", left: 24, until: "2026-12-31" }],
            pending: { days: 3, policy: "Annual leave" },
            hidden: 1,
            place: { kind: "myTimeOff", href: "/organization/people/me/time-off" },
          },
        },
      ]),
    );
    expect(screen.getByText("days left")).toBeInTheDocument();
    expect(screen.getByText("3 days of Annual leave are waiting for approval")).toBeInTheDocument();
    expect(screen.getByText("1 more you can’t see")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open my time off" })).toHaveAttribute("href", "/organization/people/me/time-off");
  });

  it("shows a drafted change with its verb, and says when the draft has expired", () => {
    const card: AnswerBlock = {
      kind: "change",
      id: "c1",
      proposalId: "p1",
      state: "draft",
      from: "",
      title: "Annual leave request",
      changes: [{ name: "Balance", from: "24 days", to: "21 days" }],
      warnings: ["Anna Lee is off too."],
      verb: "send",
    };
    const { unmount } = render(noddo([card]));
    expect(screen.getByText("Drafted by AI — review before sending")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send request" })).toBeInTheDocument();
    expect(screen.getByText("Anna Lee is off too.")).toBeInTheDocument();
    unmount();

    render(noddo([card], new Date(Date.now() - 31 * 60 * 1000).toISOString()));
    expect(screen.getByText("This draft expired after 30 minutes. Data may have changed.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Send request" })).toBeNull();
  });
});
