import { render, screen } from "@testing-library/react";
import { ErrorState } from "@/components/feedback/ErrorState";
import { BackendUnavailableError, ConflictError, ForbiddenError, NotEntitledError, NotFoundError, ServerError } from "@/components/clients/exceptions";

describe("ErrorState", () => {
  it("offers a retry for a failure that may pass", () => {
    render(<ErrorState error={new ServerError("boom", { status: 500, code: "E00500" })} onRetry={jest.fn()} />);
    expect(screen.getByRole("button", { name: /Try again/ })).toBeInTheDocument();
  });

  it("says one thing for every failure nobody meant, with no code, and keeps a refusal's own reason", () => {
    const { rerender } = render(<ErrorState error={new ServerError("boom", { status: 500, code: "E00000" })} />);
    for (const error of [new ServerError("boom", { status: 500, code: "E00000" }), new BackendUnavailableError(), new TypeError("x is undefined"), new Error("Minified React error 185")]) {
      rerender(<ErrorState error={error} />);
      expect(screen.getByRole("alert")).toHaveTextContent(/^We couldn’t load thisNothing is lost\. Try again in a moment\.Try again$/);
    }
    rerender(<ErrorState error={new ConflictError("busy", { status: 409, code: "E00409" })} />);
    expect(screen.queryByText("Nothing is lost. Try again in a moment.")).not.toBeInTheDocument();
  });

  // A refusal of rights answers the same however often it is asked.
  it("makes Try again the main button of a page, and a quiet one inside a panel", () => {
    const { rerender } = render(<ErrorState error={new Error("x")} />);
    expect(screen.getByRole("button", { name: "Try again" })).toHaveAttribute("data-variant", "primary");
    rerender(<ErrorState error={new Error("x")} compact />);
    expect(screen.getByRole("button", { name: "Try again" })).toHaveAttribute("data-variant", "secondary");
  });

  it("offers no retry for a refusal of rights", () => {
    render(<ErrorState error={new ForbiddenError("nope", { status: 403, code: "E00403" })} onRetry={jest.fn()} />);
    expect(screen.getByText("This is private")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Try again/ })).not.toBeInTheDocument();
  });

  it("says a record is gone in place of the page's words about a load that failed, and offers no retry", () => {
    render(<ErrorState error={new NotFoundError("no process", { status: 404, code: "E00404" })}
      title="We couldn’t load this process" message="Nothing is lost. Try again in a moment." onRetry={jest.fn()} />);

    expect(screen.getByText("We can't find this")).toBeInTheDocument();
    expect(screen.queryByText("We couldn’t load this process")).not.toBeInTheDocument();
    expect(screen.queryByText("Nothing is lost. Try again in a moment.")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Try again/ })).not.toBeInTheDocument();
  });

  // A page's own "try again" would be untrue for a commercial refusal; every module is in every plan, so there is no
  // "not in your plan" heading either.
  it("gives a commercial refusal's own sentence and offers no retry", () => {
    render(<ErrorState error={new NotEntitledError("no SALARY", { status: 402, code: "BIL00001" })}
      title="We couldn’t load salaries" message="Nothing is lost. Try again in a moment." onRetry={jest.fn()} />);

    expect(screen.queryByText("Not in your company's plan")).not.toBeInTheDocument();
    expect(screen.getByText("Your company's plan does not include this. The account owner can change the plan.")).toBeInTheDocument();
    expect(screen.queryByText("Nothing is lost. Try again in a moment.")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Try again/ })).not.toBeInTheDocument();
  });
});
