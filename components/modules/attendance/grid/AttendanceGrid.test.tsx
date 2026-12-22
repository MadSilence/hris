import { fireEvent, render, screen } from "@testing-library/react";

import type { AttendanceReportRow } from "@/models/attendance";
import { partialMock } from "@/test/types";
import { AttendanceGrid } from "./AttendanceGrid";

const drawn = jest.fn();
jest.mock("./DayRow", () => ({
  ...jest.requireActual("./DayRow"),
  DayRow: () => {
    drawn();
    return null;
  },
}));

const row = (id: string, firstName: string) =>
  partialMock<AttendanceReportRow>({
    person: partialMock<AttendanceReportRow["person"]>({ id, firstName, lastName: "Byron" }),
    totals: partialMock<AttendanceReportRow["totals"]>({ loggedMinutes: 480, expectedMinutes: 480, overtimeMinutes: 0 }),
    days: [],
  });

const grid = (rows: AttendanceReportRow[], onOpen: (row: AttendanceReportRow) => void) => (
  <AttendanceGrid
    dates={["2026-12-01"]}
    today="2026-12-01"
    groups={[{ key: "all", name: null, rows }]}
    variant="hours"
    isLoading={false}
    hasNextPage={false}
    isFetchingNextPage={false}
    onLoadMore={() => {}}
    onOpen={onOpen}
  />
);

describe("AttendanceGrid — a long list", () => {
  beforeAll(() => {
    window.ResizeObserver ??= class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  });

  it("draws only the people who came with the next page, and the drawn ones call the page's latest callback", () => {
    const first = row("p1", "Ada");
    const { rerender } = render(grid([first], jest.fn()));
    drawn.mockClear();

    const latest = jest.fn();
    rerender(grid([first, row("p2", "Ben")], latest));

    expect(drawn).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getAllByRole("row")[1]);
    expect(latest).toHaveBeenCalledWith(first);
  });
});
