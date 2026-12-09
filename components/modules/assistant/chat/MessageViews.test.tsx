import { render, screen } from "@testing-library/react";
import { NoddoMessage } from "./MessageViews";

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }), usePathname: () => "/dashboard" }));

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
});
