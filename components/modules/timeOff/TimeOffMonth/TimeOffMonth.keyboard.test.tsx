import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TimeOffRequestStatus } from "@/api/modules/timeOff/timeOffRequests/dto";
import { partialMock } from "@/test/types";
import type { TimeOffPolicy, TimeOffRequest } from "@/models/timeOff";
import { TimeOffMonth } from "./TimeOffMonth";

let mockToday: string | null = null;
jest.mock("@/components/hooks/useCompanyToday", () => ({
  useCompanyToday: () => mockToday ?? jest.requireActual("@/lib/date").dateToISO(new Date()),
}));

const cell = (iso: string) => document.querySelector<HTMLElement>(`[data-day="${iso}"]`)!;
const month = (onPick?: (start: string, end: string) => void) =>
  render(
    <TimeOffMonth
      requests={[
        partialMock<TimeOffRequest>({
          id: "r1",
          policyId: "p1",
          startDate: "2026-10-13",
          endDate: "2026-10-14",
          requestedAmount: 2,
          status: TimeOffRequestStatus.Approved,
        }),
      ]}
      policyMap={new Map([["p1", partialMock<TimeOffPolicy>({ id: "p1", name: "Annual leave" })]])}
      holidays={new Map([["2026-10-05", ["Autumn Day"]]])}
      isNonWorking={() => false}
      awaitingIds={new Set()}
      onPick={onPick}
      onOpenRequest={jest.fn()}
    />,
  );

describe("TimeOffMonth — the keyboard", () => {
  // Real timers with a fixed clock: user-event waits on timers between keys.
  beforeAll(() => jest.useFakeTimers({ now: new Date(2026, 9, 15, 9, 0, 0), doNotFake: ["setTimeout", "setInterval"] }));
  afterAll(() => jest.useRealTimers());

  it("picks a range with Enter, the arrows and Enter", async () => {
    const onPick = jest.fn();
    const user = userEvent.setup();
    month(onPick);
    expect(screen.getAllByRole("gridcell").filter((c) => c.tabIndex === 0)).toEqual([cell("2026-10-15")]);

    act(() => cell("2026-10-15").focus());
    await user.keyboard("{Enter}{ArrowRight}{ArrowRight}");
    expect(cell("2026-10-16")).toHaveAttribute("aria-selected", "true");
    expect(onPick).not.toHaveBeenCalled();
    await user.keyboard("{Enter}");
    expect(onPick).toHaveBeenCalledWith("2026-10-15", "2026-10-17");
  });

  it("opens on the company's month, also when its zone arrives after the first render", () => {
    const shown = month(jest.fn());
    mockToday = "2026-11-01";
    try {
      shown.rerender(
        <TimeOffMonth requests={[]} policyMap={new Map()} holidays={new Map()} isNonWorking={() => false} awaitingIds={new Set()}
          onPick={jest.fn()} onOpenRequest={jest.fn()} />,
      );
      expect(screen.getByRole("grid", { name: "November 2026" })).toBeInTheDocument();
    } finally {
      mockToday = null;
    }
  });

  it("extends with Shift, and Escape drops the pick", async () => {
    const onPick = jest.fn();
    const user = userEvent.setup();
    month(onPick);
    act(() => cell("2026-10-15").focus());
    await user.keyboard("{Shift>}{ArrowLeft}{/Shift}{Escape}");
    expect(cell("2026-10-14")).toHaveAttribute("aria-selected", "false");
    await user.keyboard("{Shift>}{ArrowLeft}{/Shift} ");
    expect(onPick.mock.calls).toEqual([["2026-10-13", "2026-10-14"]]);
  });

  it("turns the month with the focus", async () => {
    const user = userEvent.setup();
    month(jest.fn());
    act(() => cell("2026-10-15").focus());
    await user.keyboard("{PageDown}");
    expect(screen.getByRole("grid", { name: "November 2026" })).toBeInTheDocument();
    expect(cell("2026-11-15")).toHaveFocus();
  });

  it("names a day by its date, its holiday and its leave", () => {
    month(jest.fn());
    expect(cell("2026-10-05")).toHaveAccessibleName("Monday, 5 October 2026: Autumn Day");
    expect(cell("2026-10-13")).toHaveAccessibleName("Tuesday, 13 October 2026: Annual leave");
  });

  it("is no grid to pick on when nothing can be requested", () => {
    month();
    expect(screen.queryByRole("grid")).toBeNull();
    expect(cell("2026-10-15")).not.toHaveAttribute("tabindex");
  });
});
