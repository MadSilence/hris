import { render, screen } from "@testing-library/react";
import { AttendanceLegend, legendFits } from "./AttendanceLegend";

const width = (prop: "scrollWidth" | "clientWidth", value: number) =>
  jest.spyOn(HTMLElement.prototype, prop, "get").mockReturnValue(value);

describe("AttendanceLegend", () => {
  afterEach(() => jest.restoreAllMocks());

  it("fits only whole", () => {
    expect(legendFits(500, 500)).toBe(true);
    expect(legendFits(501, 500)).toBe(false);
  });

  it("stands on one line when there is room", () => {
    width("scrollWidth", 400);
    width("clientWidth", 600);
    render(<AttendanceLegend variant="hours" />);
    expect(screen.queryByRole("button", { name: "What the days mean" })).not.toBeInTheDocument();
    expect(screen.getAllByText("Overtime").length).toBeGreaterThan(1);
  });

  it("folds behind the (i) when there is not, rather than wrap", () => {
    width("scrollWidth", 600);
    width("clientWidth", 300);
    render(<AttendanceLegend variant="hours" />);
    expect(screen.getByRole("button", { name: "What the days mean" })).toBeInTheDocument();
  });
});
