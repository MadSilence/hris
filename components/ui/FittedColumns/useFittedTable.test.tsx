import * as React from "react";
import { render, renderHook } from "@testing-library/react";
import { fittedFrame, guessedHead, leastWidths, useFittedTable, type TableColumn } from "./useFittedTable";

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

describe("what a list takes from its columns", () => {
  const columns = [{ cap: 320, least: 196, guess: 240 }, { cap: 180, least: 110, guess: 140 }, 48];

  it("scrolls sideways under the sum of the least widths, loading or not", () => {
    const { result } = renderHook(() => useFittedTable(columns, null, null));
    expect(fittedFrame(result.current)).toMatchObject({ nameMin: 196, fixedWidths: [110, 48] });
    expect(leastWidths(columns)).toEqual({ nameMin: 196, fixedWidths: [110, 48] });
  });

  it("draws a loading list at its likely widths", () => {
    expect(columns.map(guessedHead)).toEqual([{ width: 240 }, { width: 140 }, { width: 48 }]);
  });
});

describe("a column's least width, measured", () => {
  /** Title cells as wide as `titles` alone, and as `cells` with the rows drawn. */
  const Measured: React.FC<{ columns: TableColumn[]; titles: number[]; cells: number[] }> = ({ columns, titles, cells }) => {
    const fit = useFittedTable(columns, "key", null);
    const body = React.useRef<HTMLTableSectionElement>(null);
    const width = (i: number) => () => {
      const w = body.current?.style.display === "none" ? titles[i] : cells[i];
      return { width: w, height: 0, top: 0, left: 0, right: w, bottom: 0, x: 0, y: 0, toJSON: () => ({}) };
    };
    return (
      <div ref={fit.frameRef}>
        <table>
          <thead>
            <tr>
              {columns.map((_, i) => (
                <th key={i} ref={(th) => { if (th) th.getBoundingClientRect = width(i); }} />
              ))}
            </tr>
          </thead>
          <tbody ref={body}><tr><td /></tr></tbody>
        </table>
        <output>{fit.least.join(",")}</output>
      </div>
    );
  };

  it("is never under the column's whole title, however short its values", () => {
    const columns: TableColumn[] = [{ cap: 320, least: 100, guess: 200 }, { cap: 200, least: 100, guess: 120 }];
    const { getByRole } = render(<Measured columns={columns} titles={[60, 180]} cells={[300, 180]} />);
    expect(getByRole("status")).toHaveTextContent("100,180");
  });

  it("holds a date column at its widest date", () => {
    const columns: TableColumn[] = [{ cap: 140, least: 100, guess: 120, whole: true }, { cap: 140, least: 100, guess: 120 }];
    const { getByRole } = render(<Measured columns={columns} titles={[50, 50]} cells={[128, 128]} />);
    expect(getByRole("status")).toHaveTextContent("128,100");
  });
});
