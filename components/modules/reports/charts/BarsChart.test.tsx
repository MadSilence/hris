import { render, screen } from "@testing-library/react";
import { BarsChart } from "./BarsChart";
import type { ChartData } from "./chartModel";

const data: ChartData = {
  categories: [
    { key: "eng", label: "Engineering" },
    { key: "sales", label: "Sales" },
    { key: "__other", label: "", folded: 10 },
  ],
  series: [
    {
      key: "headcount",
      label: "Headcount",
      values: [
        { value: 40, suppressed: false },
        { value: 28, suppressed: false },
        { value: 64, suppressed: false },
      ],
    },
  ],
  measureLabel: "Headcount",
  unit: "number",
};

const barOf = (name: string) => screen.getByText(name).closest("div")?.querySelector("span.relative > span");

describe("BarsChart", () => {
  it("gives the accent to the biggest named group, never to Other", () => {
    render(<BarsChart data={data} size="window" />);
    expect(barOf("Engineering")).toHaveClass("bg-chart-1");
    expect(barOf("Other · 10")).toHaveClass("bg-chart-neutral");
  });

  it("writes a doer's part in the tasks under their name", () => {
    render(
      <BarsChart
        data={{ ...data, categories: [{ key: "u1", label: "John Lee", detail: ["LINE_MANAGER", "SPECIFIC_USER"] }], series: [{ ...data.series[0], values: [{ value: 8, suppressed: false }] }] }}
        size="window"
      />,
    );
    expect(screen.getByText("John Lee")).toBeInTheDocument();
    expect(screen.getByText("Manager, Named in the task")).toHaveClass("text-tertiary");
  });

  it("writes the opened report's values in the accent", () => {
    render(<BarsChart data={data} size="window" />);
    expect(screen.getByText("40")).toHaveClass("text-accent-text", "font-medium");
  });
});
