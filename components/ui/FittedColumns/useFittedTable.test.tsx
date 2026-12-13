import * as React from "react";
import { render } from "@testing-library/react";
import { useFittedTable, type TableColumn } from "./useFittedTable";

const COLUMNS: TableColumn[] = [
  { cap: 400, least: 100, guess: 200 },
  { cap: 400, least: 100, guess: 200 },
];

const Table: React.FC<{ rows: number }> = ({ rows }) => {
  const fit = useFittedTable(COLUMNS, "key", rows);
  return (
    <div ref={fit.frameRef} data-testid="frame">
      <table>
        <thead>
          <tr>
            <th style={fit.head(0)}>A</th>
            <th style={fit.head(1)}>B</th>
          </tr>
        </thead>
      </table>
    </div>
  );
};

describe("useFittedTable", () => {
  let frameWidth = 1104;
  beforeAll(() => {
    Object.defineProperty(HTMLElement.prototype, "clientWidth", {
      configurable: true,
      get() {
        return this.getAttribute?.("data-testid") === "frame" ? frameWidth : 0;
      },
    });
  });

  it("takes the frame's width again when new rows are drawn, without waiting for a resize to be observed", () => {
    const { rerender, getAllByRole } = render(<Table rows={0} />);
    const total = () => getAllByRole("columnheader").reduce((sum, th) => sum + parseFloat(th.style.width || "0"), 0);
    expect(total()).toBeCloseTo(1104);

    // The rows bring the page's scrollbar: the frame narrows and no observer reports it.
    frameWidth = 1089;
    rerender(<Table rows={12} />);

    expect(total()).toBeCloseTo(1089);
  });
});
