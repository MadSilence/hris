import * as React from "react";
import { render, screen } from "@testing-library/react";
import { NoReportsMatch } from "./NoReportsMatch";

describe("NoReportsMatch", () => {
  it("offers a maker New report and says they can make it", () => {
    render(<NoReportsMatch query="zzz" onClearSearch={jest.fn()} onNewReport={jest.fn()} />);
    expect(screen.getByText("Try another word, or make this report yourself.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "New report" })).toBeInTheDocument();
  });

  it("does not tell a reader who may not make reports to make one", () => {
    render(<NoReportsMatch query="zzz" onClearSearch={jest.fn()} />);
    expect(screen.getByText("Try another word.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "New report" })).toBeNull();
    expect(screen.getByRole("button", { name: "Clear search" })).toBeInTheDocument();
  });
});
