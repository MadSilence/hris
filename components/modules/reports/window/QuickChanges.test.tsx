import { render, screen } from "@testing-library/react";
import type { ReportFieldDTO } from "@/api/modules/reports/dto";
import { QuickChanges, type QuickChangeOptions } from "./QuickChanges";

const field = (id: string, label: string): ReportFieldDTO =>
  ({ id, label, type: "REF", multi: false, groupable: true, measurable: false }) as ReportFieldDTO;

const options: QuickChangeOptions = {
  split: [field("sys:department", "Department"), field("sys:office", "Office")],
  savedSplit: "sys:department",
  date: true,
  range: false,
  currencies: [],
  somePeople: false,
};

describe("the header's quick changes", () => {
  it("is one row of chips: the split in a sentence, the date, and who it is for", () => {
    render(<QuickChanges options={options} view={{}} onChange={() => undefined} onReset={() => undefined} />);
    expect(screen.getByRole("button", { name: /Split by department/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Date" })).toHaveTextContent("Today");
    expect(screen.getByRole("button", { name: "Who it’s for" })).toHaveTextContent("Everyone");
  });

  it("marks who it is for as changed when the view counts everyone instead of the saved people", () => {
    render(
      <QuickChanges
        options={{ ...options, somePeople: true }}
        view={{ everyone: true }}
        onChange={() => undefined}
        onReset={() => undefined}
      />,
    );
    expect(screen.getByRole("button", { name: "Who it’s for" })).toHaveAttribute("data-changed", "true");
    expect(screen.getByText("You changed the view. The report itself stays as it was.")).toBeInTheDocument();
  });
});
