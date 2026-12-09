import * as React from "react";
import { render, screen, within } from "@testing-library/react";
import { SalaryGrid } from "./SalaryTable";

const columns = [{ key: "name", label: "Person" }];

describe("SalaryGrid", () => {
  it("keeps the totals inside the table's scroller, so they slide sideways with the columns", () => {
    render(
      <SalaryGrid columns={columns} template="1fr" minWidth="900px" label="Pay period" footer={<span>Total EUR</span>}>
        <div role="row">Anna</div>
      </SalaryGrid>,
    );

    expect(within(screen.getByRole("table", { name: "Pay period" })).getByText("Total EUR")).toBeInTheDocument();
  });

  it("shows no totals over a state", () => {
    render(<SalaryGrid columns={columns} template="1fr" minWidth="900px" label="Pay period" overlay={<p>Nothing here</p>} footer={<span>Total EUR</span>} />);

    expect(screen.queryByText("Total EUR")).not.toBeInTheDocument();
  });
});
