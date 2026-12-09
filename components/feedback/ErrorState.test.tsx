import { render, screen } from "@testing-library/react";
import { ErrorState } from "@/components/feedback/ErrorState";
import { ForbiddenError, NotEntitledError, ServerError } from "@/components/clients/exceptions";

describe("ErrorState", () => {
  it("offers a retry for a failure that may pass", () => {
    render(<ErrorState error={new ServerError("boom", { status: 500, code: "E00500" })} onRetry={jest.fn()} />);
    expect(screen.getByRole("button", { name: /Try again/ })).toBeInTheDocument();
  });

  // A refusal of rights answers the same however often it is asked.
  it("offers no retry for a refusal of rights", () => {
    render(<ErrorState error={new ForbiddenError("nope", { status: 403, code: "E00403" })} onRetry={jest.fn()} />);
    expect(screen.getByText("This is private")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Try again/ })).not.toBeInTheDocument();
  });

  // A page's own "could not load, try again" would be untrue for a module the plan does not give.
  it("says a module is not in the plan, over the page's own words, and offers no retry", () => {
    render(<ErrorState error={new NotEntitledError("no SALARY", { status: 402, code: "BIL00001" })}
      title="We couldn’t load salaries" message="Nothing is lost. Try again in a moment." onRetry={jest.fn()} />);

    expect(screen.getByText("Not in your company's plan")).toBeInTheDocument();
    expect(screen.getByText("Your company's plan does not include this. The account owner can change the plan.")).toBeInTheDocument();
    expect(screen.queryByText("Nothing is lost. Try again in a moment.")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Try again/ })).not.toBeInTheDocument();
  });
});
