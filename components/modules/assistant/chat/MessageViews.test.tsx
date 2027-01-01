import { render, screen } from "@testing-library/react";
import { NoddoMessage } from "./MessageViews";
import type { AnswerBlock } from "@/models/assistant";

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

  it("says an answer is not whole, with one way to ask again", () => {
    render(noddo([{ kind: "text", text: "Ann is out." }, { kind: "unfinished", why: "failed" }]));
    expect(screen.getByText("This answer isn’t complete.")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Ask again" })).toHaveLength(1);
  });

  it("says a file is gone without offering to ask without it", () => {
    render(noddo([{ kind: "unfinished", why: "fileGone" }]));
    expect(screen.getByText(/Attach it again/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Ask again" })).toBeNull();
  });

  it("opens a person's profile from their row, and leaves a row without an id as words", () => {
    render(
      noddo([
        {
          kind: "data",
          block: {
            kind: "people",
            rows: [
              { id: "u1", name: "Anna Smith", line: "Designer" },
              { name: "Boris Ray", line: "Engineer" },
            ],
            total: 2,
            hidden: 0,
          },
        },
      ]),
    );
    expect(screen.getByRole("link", { name: /Anna Smith/ })).toHaveAttribute("href", "/organization/people/u1");
    expect(screen.queryByRole("link", { name: /Boris Ray/ })).toBeNull();
  });

  it("leads a long list out through one button under it, not a link inside the card", () => {
    const rows = Array.from({ length: 7 }, (_, i) => ({ id: `u${i}`, name: `Person ${i}`, avatarUrl: i === 0 ? "https://x/a.png" : null }));
    render(
      noddo([
        { kind: "text", text: "**7 people** have no manager." },
        { kind: "data", block: { kind: "people", rows, total: 7, hidden: 0, place: { kind: "people", href: "/organization/people?f=x" } } },
      ]),
    );
    expect(screen.getByRole("link", { name: "Open in People" })).toHaveAttribute("href", "/organization/people?f=x");
    expect(screen.queryByText(/Show all/)).toBeNull();
  });

  it("keeps a list's own link over a page card to the same page, which would lose the filter", () => {
    const rows = [{ id: "u1", name: "Anna Lee", avatarUrl: null }];
    render(
      noddo([
        { kind: "data", block: { kind: "people", rows, total: 33, hidden: 0, place: { kind: "people", href: "/organization/people?f=x" } } },
        { kind: "data", block: { kind: "page", page: "people", view: null, href: "/organization/people" } },
      ]),
    );
    expect(screen.getByRole("link", { name: "Open in People" })).toHaveAttribute("href", "/organization/people?f=x");
    expect(screen.queryByRole("link", { name: /Go/ })).toBeNull();
  });

  it("offers a page as a card on its own, and as a button under steps", () => {
    const page = { kind: "data" as const, block: { kind: "page" as const, page: "role" as const, view: null, name: "Manager", href: "/settings/people/roles/m" } };
    const { unmount } = render(noddo([{ kind: "text", text: "Here’s the Manager role." }, page]));
    expect(screen.getByRole("link", { name: /Go/ })).toHaveAttribute("href", "/settings/people/roles/m");
    unmount();
    render(noddo([{ kind: "text", text: "On the role.\n\n1. Select **Manager**." }, page]));
    expect(screen.getByRole("link", { name: "Open the Manager role" })).toHaveAttribute("href", "/settings/people/roles/m");
    expect(screen.queryByRole("link", { name: /Go/ })).toBeNull();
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
      expiresAt: new Date(Date.now() + 600_000).toISOString(),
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

    render(noddo([{ ...card, expiresAt: new Date(Date.now() - 1000).toISOString() }]));
    expect(screen.getByText("This draft expired after 30 minutes. Data may have changed.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Send request" })).toBeNull();
  });

  it("words a proposal's card from the catalogue, its dates in the reader's short style", () => {
    const year = new Date().getFullYear();
    const card: AnswerBlock = {
      kind: "change",
      id: "c2",
      proposalId: "p2",
      expiresAt: new Date(Date.now() + 600_000).toISOString(),
      state: "draft",
      from: "",
      title: { key: "title.timeOffRequest", values: { hasPolicy: "yes", policy: "Annual leave", name: "Ann Lee" } },
      changes: [
        { name: { key: "row.dates" }, from: "", to: { key: "value.date", values: { date: { dates: [`${year}-07-13`, `${year}-07-17`] } } } },
        { name: { key: "row.duration" }, from: "", to: { key: "value.amount", values: { unit: "working", count: 1 } } },
      ],
      warnings: [{ key: "warning.alsoOff", values: { name: "Bob Ray", dates: { dates: [`${year}-07-14`, `${year}-07-14`] } } }],
      verb: "send",
    };
    render(noddo([card]));
    expect(screen.getByText("Request Annual leave for Ann Lee")).toBeInTheDocument();
    expect(screen.getByText("Dates")).toBeInTheDocument();
    expect(screen.getByText("13–17 Jul")).toBeInTheDocument();
    expect(screen.getByText("1 working day")).toBeInTheDocument();
    expect(screen.getByText("Also off: Bob Ray (14 Jul).")).toBeInTheDocument();
  });
});
