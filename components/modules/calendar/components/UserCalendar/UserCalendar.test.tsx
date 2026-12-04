import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { UserCalendar } from "@/components/modules/calendar/components/UserCalendar/UserCalendar";

jest.mock("@/components/providers/CompanyDataProvider/CompanyDataProvider", () => ({
  useCompanyData: () => ({ company: undefined }),
}));

/**
 * The day facts a caller is handed, and the month it is told about (Attendance's profile tab). The
 * grid is shared with Time off, so what is guarded here is that a caller is told the truth about a
 * day — a holiday and a day of leave are exactly the days that have no norm.
 */
const holidays = [{ id: "h1", name: "Autumn Day", date: "2026-10-05" }];
const timeOff = [
  { id: "t1", label: "Annual leave", startDate: "2026-10-12", endDate: "2026-10-14", tone: "approved" as const },
];

const renderCalendar = (props: Partial<React.ComponentProps<typeof UserCalendar>> = {}) =>
  render(<UserCalendar holidays={holidays} timeOff={timeOff} {...props}/>);

/** A day cell's content: its own marks, so a flag that is wrong reads as wrong text. */
const day = (iso: string, marks: string) => <span data-test={`day-${iso}`}>{marks}</span>;

describe("UserCalendar — what a caller is told", () => {
  beforeAll(() => jest.useFakeTimers({ now: new Date(2026, 9, 15, 9, 0, 0) }));
  afterAll(() => jest.useRealTimers());

  it("tells the caller the visible month, and every step of it", () => {
    const onMonthChange = jest.fn();
    renderCalendar({ onMonthChange });

    expect(onMonthChange).toHaveBeenLastCalledWith("2026-10");
    fireEvent.click(screen.getByRole("button", { name: /next/i }));
    expect(onMonthChange).toHaveBeenLastCalledWith("2026-11");
  });

  // Walk 2026-12-02: a pay period's "Open attendance" at August opened on today's month instead.
  it("opens on the month it is asked to open on, and tells the caller that month", () => {
    const onMonthChange = jest.fn();
    renderCalendar({ onMonthChange, initialMonth: "2026-08" });

    expect(onMonthChange).toHaveBeenLastCalledWith("2026-08");
    expect(onMonthChange).not.toHaveBeenCalledWith("2026-10");
  });

  it("offers Today in the split toolbar only away from the current month", () => {
    const onMonthChange = jest.fn();
    renderCalendar({ toolbar: "split", onMonthChange });

    expect(screen.queryByRole("button", { name: "Today" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /next/i }));
    fireEvent.click(screen.getByRole("button", { name: "Today" }));

    expect(onMonthChange).toHaveBeenLastCalledWith("2026-10");
    expect(screen.queryByRole("button", { name: "Today" })).not.toBeInTheDocument();
  });

  it("draws only the weeks the month touches", () => {
    // October 2026 starts on a Thursday and ends on a Saturday: five rows, Mon 28 Sep – Sun 1 Nov.
    // The grid was a fixed six, which added a week that belonged entirely to November.
    renderCalendar({ renderDay: (d) => day(d.iso, "") });

    expect(screen.getByTestId("day-2026-09-28")).toBeInTheDocument();
    expect(screen.getByTestId("day-2026-11-01")).toBeInTheDocument();
    expect(screen.queryByTestId("day-2026-11-02")).not.toBeInTheDocument();
  });

  it("tells a day cell whether the day is a holiday or held by leave", () => {
    renderCalendar({
      renderDay: (d) => day(d.iso, `${d.isHoliday ? "H" : ""}${d.isTimeOff ? "L" : ""}`),
    });

    expect(screen.getByTestId("day-2026-10-05")).toHaveTextContent("H");
    expect(screen.getByTestId("day-2026-10-13")).toHaveTextContent("L");
    expect(screen.getByTestId("day-2026-10-06")).toHaveTextContent("");
  });

  it("reports a click as a span of one day", () => {
    const onSelectRange = jest.fn();
    renderCalendar({ onSelectRange, renderDay: (d) => day(d.iso, "") });

    // The drag is how a span is picked; a click is the same gesture with one day in it.
    fireEvent.pointerDown(screen.getByTestId("day-2026-10-07"));
    fireEvent.pointerUp(window);

    expect(onSelectRange).toHaveBeenCalledWith("2026-10-07", "2026-10-07");
  });

  it("keeps the picked span on screen after the drag", () => {
    renderCalendar({
      selectedRange: { start: "2026-10-07", end: "2026-10-09" },
      renderDay: (d) => day(d.iso, ""),
    });

    // One soft band over the run, not a box per day: three columns from Wednesday (design fixes, fix 2).
    const bands = document.querySelectorAll("span.bg-accent-subtle");
    expect(bands).toHaveLength(1);
    expect(bands[0]).toHaveAttribute("data-band-start", "2");
    expect(bands[0]).toHaveAttribute("data-band-len", "3");

    // Only the ends carry their number in a soft circle, so a run reads as one run.
    const dayNumber = (iso: string) =>
      screen.getByTestId(`day-${iso}`).closest("div[class*=\"min-h-\"]")?.querySelector("span");
    expect(dayNumber("2026-10-07")).toHaveClass("bg-accent-muted");
    expect(dayNumber("2026-10-08")).not.toHaveClass("bg-accent-muted");
    expect(dayNumber("2026-10-09")).toHaveClass("bg-accent-muted");
  });
});

/**
 * The keyboard picks a range the way the drag does (B7): one day in the tab order, the arrows move it, Enter or
 * Space opens and closes a pick, Shift with a move extends it, Escape drops it — and the caller is told the same
 * thing a drag tells it.
 */
describe("UserCalendar — the keyboard", () => {
  // Real timers with a fixed clock: user-event waits on timers between keys.
  beforeAll(() => jest.useFakeTimers({ now: new Date(2026, 9, 15, 9, 0, 0), doNotFake: ["setTimeout", "setInterval"] }));
  afterAll(() => jest.useRealTimers());

  const cell = (iso: string) => document.querySelector<HTMLElement>(`[data-day="${iso}"]`)!;
  const mistBand = () => document.querySelector("span.bg-mist");

  it("keeps exactly one day in the tab order, and moves it with the focus", async () => {
    const user = userEvent.setup();
    renderCalendar({ onSelectRange: jest.fn() });

    const tabbable = () => screen.getAllByRole("gridcell").filter((c) => c.tabIndex === 0);
    expect(tabbable()).toEqual([cell("2026-10-15")]); // today
    expect(cell("2026-10-15")).toHaveAttribute("aria-current", "date");

    await user.tab();
    await user.tab();
    await user.tab();
    await user.tab(); // Today, previous, next, then the grid
    expect(cell("2026-10-15")).toHaveFocus();

    await user.keyboard("{ArrowRight}{ArrowDown}");
    expect(cell("2026-10-23")).toHaveFocus();
    expect(tabbable()).toEqual([cell("2026-10-23")]);

    await user.keyboard("{Home}");
    expect(cell("2026-10-19")).toHaveFocus(); // the week starts on Monday
    await user.keyboard("{End}");
    expect(cell("2026-10-25")).toHaveFocus();
    await user.keyboard("{ArrowUp}{ArrowLeft}");
    expect(cell("2026-10-17")).toHaveFocus();
  });

  it("names a day by its full date, with the holiday and leave on it", () => {
    renderCalendar({ onSelectRange: jest.fn() });

    expect(screen.getByRole("grid", { name: "October 2026" })).toBeInTheDocument();
    expect(cell("2026-10-07")).toHaveAccessibleName("Wednesday, 7 October 2026");
    expect(cell("2026-10-05")).toHaveAccessibleName("Monday, 5 October 2026: Autumn Day");
    expect(cell("2026-10-13")).toHaveAccessibleName("Tuesday, 13 October 2026: Annual leave");
  });

  it("picks with Enter the same dates a drag picks, drawing the drag's Mist while choosing", async () => {
    const dragged = jest.fn();
    const { unmount } = renderCalendar({ onSelectRange: dragged });
    fireEvent.pointerDown(cell("2026-10-07"));
    fireEvent.pointerEnter(cell("2026-10-08"));
    fireEvent.pointerEnter(cell("2026-10-09"));
    fireEvent.pointerUp(window);
    unmount();

    const user = userEvent.setup();
    const typed = jest.fn();
    renderCalendar({ onSelectRange: typed });
    act(() => cell("2026-10-15").focus());
    await user.keyboard("{ArrowLeft>8/}{Enter}");
    expect(mistBand()).toHaveAttribute("data-band-len", "1");
    expect(cell("2026-10-09")).toHaveAttribute("aria-selected", "false");

    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(mistBand()).toHaveAttribute("data-band-start", "2");
    expect(mistBand()).toHaveAttribute("data-band-len", "3");
    expect(cell("2026-10-08")).toHaveAttribute("aria-selected", "true");
    expect(typed).not.toHaveBeenCalled();

    await user.keyboard(" ");
    expect(typed).toHaveBeenCalledWith("2026-10-07", "2026-10-09");
    expect(typed.mock.calls).toEqual(dragged.mock.calls);
    expect(mistBand()).toBeNull();
  });

  it("extends a pick with Shift and the arrows, backwards too", async () => {
    const user = userEvent.setup();
    const onSelectRange = jest.fn();
    renderCalendar({ onSelectRange });
    act(() => cell("2026-10-09").focus());

    await user.keyboard("{Shift>}{ArrowLeft}{ArrowLeft}{/Shift}");
    expect(mistBand()).toHaveAttribute("data-band-len", "3");
    await user.keyboard("{Enter}");

    expect(onSelectRange).toHaveBeenCalledWith("2026-10-07", "2026-10-09");
  });

  it("drops the pick on Escape and reports nothing", async () => {
    const user = userEvent.setup();
    const onSelectRange = jest.fn();
    renderCalendar({ onSelectRange });
    act(() => cell("2026-10-07").focus());

    await user.keyboard("{Enter}{ArrowRight}");
    expect(mistBand()).not.toBeNull();
    await user.keyboard("{Escape}");

    expect(mistBand()).toBeNull();
    expect(cell("2026-10-08")).toHaveFocus();
    // A pointer release elsewhere does not commit a keyboard pick either.
    await user.keyboard("{Enter}");
    fireEvent.pointerUp(window);
    expect(onSelectRange).not.toHaveBeenCalled();
  });

  it("turns the month on PageDown and PageUp, and when an arrow leaves it", async () => {
    const user = userEvent.setup();
    const onMonthChange = jest.fn();
    renderCalendar({ onSelectRange: jest.fn(), onMonthChange });
    act(() => cell("2026-10-31").focus());

    await user.keyboard("{PageDown}");
    expect(onMonthChange).toHaveBeenLastCalledWith("2026-11");
    expect(screen.getByRole("grid", { name: "November 2026" })).toBeInTheDocument();
    expect(cell("2026-11-30")).toHaveFocus(); // 31 October has no 31 November
    expect(cell("2026-11-30").tabIndex).toBe(0);

    await user.keyboard("{PageUp}");
    expect(onMonthChange).toHaveBeenLastCalledWith("2026-10");
    expect(cell("2026-10-30")).toHaveFocus();

    await user.keyboard("{ArrowDown}");
    expect(onMonthChange).toHaveBeenLastCalledWith("2026-11");
    expect(cell("2026-11-06")).toHaveFocus();
  });

  it("stays out of the tab order when nothing can be picked", () => {
    renderCalendar();

    expect(screen.queryByRole("grid")).not.toBeInTheDocument();
    expect(document.querySelector("[data-day]")).toBeNull();
  });
});
