import { render, screen } from "@testing-library/react";
import { ProposalPage, type ProposalView } from "./ProposalPage";

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }), usePathname: () => "/proposals/p1" }));
jest.mock("../actions", () => ({ applyProposalAction: jest.fn(), dismissProposalAction: jest.fn() }));

const proposal = (over: Partial<ProposalView> = {}): ProposalView => ({
  id: "p1",
  origin: "mcp",
  clientName: "Claude",
  operation: "propose_report",
  preview: { title: { key: "title.report", values: { name: "Headcount" } }, changes: [], fingerprint: "f" },
  status: "PROPOSED",
  errorCode: null,
  expiresAt: new Date(Date.now() + 600_000).toISOString(),
  ...over,
});

describe("the proposals page", () => {
  it("says which client prepared it and offers the card's own buttons", () => {
    render(<ProposalPage proposal={proposal()} edit={null} />);
    expect(screen.getByText("Claude prepared this outside noddo. Nothing changes until you apply it here.")).toBeInTheDocument();
    expect(screen.getByText("Save the report “Headcount”")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save report" })).toBeInTheDocument();
  });

  it("shows a proposal that went stale as stale, and one already applied as its record line", () => {
    const { unmount } = render(<ProposalPage proposal={proposal({ status: "STALE" })} edit={null} />);
    expect(screen.getByText(/This changed since noddo prepared it/)).toBeInTheDocument();
    unmount();
    render(<ProposalPage proposal={proposal({ status: "APPLIED" })} edit={null} />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});
