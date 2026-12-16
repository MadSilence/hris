import { render, screen } from "@testing-library/react";
import type { PersonProcessSummary } from "@/models/lifecycle";
import { ProcessLine } from "./ProcessLine";

const onboarding: PersonProcessSummary = {
  id: "p1",
  type: "ONBOARDING",
  status: "PLANNED",
  done: 2,
  total: 5,
  overdue: 0,
  startDate: "2026-12-01",
  lastDay: null,
  finishedOn: null,
};

describe("ProcessLine — the link page", () => {
  it("points HR to the link page of a person with no account, in their pronoun, in a new tab", () => {
    render(<ProcessLine process={onboarding} linkPage={{ pronouns: "SHE" }} />);
    const link = screen.getByTestId("process-line-link-page");
    expect(link).toHaveTextContent("Her tasks are on her link page");
    expect(link).toHaveAttribute("href", "/processes/p1?linkPreview=1");
    expect(link).toHaveAttribute("target", "_blank");
  });

  it("reads \"Their\" when the pronouns are not set", () => {
    render(<ProcessLine process={onboarding} linkPage={{ pronouns: null }} />);
    expect(screen.getByTestId("process-line-link-page")).toHaveTextContent("Their tasks are on their link page");
  });

  it("says nothing of it once the person has an account, or for an offboarding", () => {
    const { rerender } = render(<ProcessLine process={onboarding} />);
    expect(screen.queryByTestId("process-line-link-page")).toBeNull();
    rerender(<ProcessLine process={{ ...onboarding, type: "OFFBOARDING", lastDay: "2026-12-18" }} linkPage={{ pronouns: "HE" }} />);
    expect(screen.queryByTestId("process-line-link-page")).toBeNull();
  });
});
