import React from "react";
import { render, screen } from "@testing-library/react";
import { isSuppressed } from "@/api/modules/reports/dto";
import { SuppressedHint, SuppressedValue } from "./SuppressedValue";

describe("a figure hidden for a small group", () => {
  it("reads as the dash and names the reason", () => {
    render(<SuppressedValue />);
    const dash = screen.getByLabelText("Fewer than 5 people");
    expect(dash.textContent).toBe("—");
  });

  it("writes the reason under the dash on Home, for answers too", () => {
    const { rerender } = render(<SuppressedHint />);
    expect(screen.getByText("Fewer than 5 people")).toBeTruthy();
    rerender(<SuppressedHint answered />);
    expect(screen.getByText("Fewer than 5 people answered")).toBeTruthy();
  });

  it("is told by the row's suppressed measures, the count kept", () => {
    const row = { people: 3, values: { headcount: 3, avg_tenure: null }, suppressed: ["avg_tenure"] };
    expect(isSuppressed(row, "avg_tenure")).toBe(true);
    expect(isSuppressed(row, "headcount")).toBe(false);
    expect(isSuppressed({ people: 12 }, "avg_tenure")).toBe(false);
  });
});
