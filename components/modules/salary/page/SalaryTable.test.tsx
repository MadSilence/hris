import { render, screen, within } from "@testing-library/react";
import { SalaryGrid } from "./SalaryTable";
import { onDay } from "@/test/onDay";

onDay("2026-12-07");

const columns = [{ key: "name", label: "Person", fit: 200 }];

describe("SalaryGrid", () => {
  it("keeps the totals inside the table's scroller, so they slide sideways with the columns", () => {
    render(
      <SalaryGrid columns={columns} label="Pay period" footer={<span>Total EUR</span>}>
        <div role="row">Anna</div>
      </SalaryGrid>,
    );

    expect(within(screen.getByRole("table", { name: "Pay period" })).getByText("Total EUR")).toBeInTheDocument();
  });

  it("shows no totals over a state", () => {
    render(<SalaryGrid columns={columns} label="Pay period" overlay={<p>Nothing here</p>} footer={<span>Total EUR</span>} />);

    expect(screen.queryByText("Total EUR")).not.toBeInTheDocument();
  });
});
