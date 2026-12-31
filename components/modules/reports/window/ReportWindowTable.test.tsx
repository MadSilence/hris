import { fireEvent, render, screen } from "@testing-library/react";
import { headcountByDepartment } from "@/test/fixtures/reportResults";
import { buildChart } from "../charts";
import { ReportTableColumns, ReportWindowTable, ReportWindowTotal } from "./ReportWindowTable";

const FRAME = 900;

describe("the report's table and its pinned total", () => {
  beforeAll(() => {
    Object.defineProperty(HTMLElement.prototype, "clientWidth", {
      configurable: true,
      get() {
        return this.classList?.contains("overflow-x-auto") ? FRAME : 0;
      },
    });
  });

  const renderBoth = () => {
    const result = headcountByDepartment();
    const chart = buildChart({}, result, "window");
    return render(
      <ReportTableColumns>
        <ReportWindowTable result={result} chart={chart} />
        <ReportWindowTotal result={result} chart={chart} />
      </ReportTableColumns>,
    );
  };

  it("lays the total on the table's own column widths", () => {
    const { container } = renderBoth();
    const heads = Array.from(container.querySelectorAll<HTMLElement>("[data-slot='report-window-table'] thead th"));
    const cols = Array.from(container.querySelectorAll<HTMLElement>("[data-slot='report-total'] col"));
    expect(heads.reduce((sum, th) => sum + parseFloat(th.style.width), 0)).toBeCloseTo(FRAME);
    expect(cols.map((c) => c.style.width)).toEqual(heads.map((th) => th.style.width));
  });

  it("counts the groups past the limit in the total's name", () => {
    const result = { ...headcountByDepartment(), groupsNotShown: 6 };
    const chart = buildChart({}, result, "window");
    render(<ReportWindowTotal result={result} chart={chart} />);
    expect(screen.getByText("Total · 10 groups")).toBeInTheDocument();
  });

  it("moves the total sideways with the table", () => {
    const { container } = renderBoth();
    const frame = container.querySelector<HTMLElement>(".overflow-x-auto")!;
    const total = container.querySelector<HTMLElement>("[data-slot='report-total']")!;
    frame.scrollLeft = 120;
    fireEvent.scroll(frame);
    expect(total.scrollLeft).toBe(120);
  });

  it("never lets a column go under its least width: the table scrolls instead", () => {
    const { container } = renderBoth();
    const table = container.querySelector<HTMLElement>("[data-slot='report-window-table']")!;
    expect(parseFloat(table.style.minWidth)).toBeGreaterThanOrEqual(160);
  });
});
