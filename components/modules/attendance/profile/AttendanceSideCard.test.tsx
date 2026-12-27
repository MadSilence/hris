import { fireEvent, render, screen } from "@testing-library/react";

import type { AttendanceEntry, AttendanceLogDay } from "@/models/attendance";
import { partialMock } from "@/test/types";
import { CopyFace, DayFace, LogFace, runsOf } from "./AttendanceSideCard";

const entry = (date: string, startTime: string, endTime: string, minutes: number): AttendanceEntry =>
  partialMock<AttendanceEntry>({ id: `${date}-${startTime}`, workDate: date, startTime, endTime, minutes, description: null });

const day = (date: string, loggedMinutes = 0): AttendanceLogDay => ({
  date,
  employed: true,
  workingDay: true,
  normMinutes: 480,
  expected: true,
  holiday: null,
  onLeave: false,
  missing: false,
  loggedMinutes,
  overtimeMinutes: 0,
  entries: loggedMinutes ? [entry(date, "09:00", "17:00", loggedMinutes)] : [],
});

const presets = {
  fullDay: { from: "09:00", to: "17:00" },
  halfDay: { from: "09:00", to: "13:00" },
  oneHour: { from: "09:00", to: "10:00" },
};

const logFace = (over: Partial<React.ComponentProps<typeof LogFace>> = {}) => (
  <LogFace
    dates={["2026-11-18", "2026-11-19", "2026-11-23"]}
    offDays={false}
    presets={presets}
    ranges={[presets.fullDay]}
    onRanges={jest.fn()}
    note=""
    onNote={jest.fn()}
    notice={null}
    hasHours={[day("2026-11-18", 480), day("2026-11-19", 480)]}
    replace={false}
    onReplace={jest.fn()}
    leftOut={[]}
    error={null}
    busy={false}
    onSubmit={jest.fn()}
    onCancel={jest.fn()}
    {...over}
  />
);

describe("picked days that already have hours", () => {
  it("names them and, kept, counts only the empty days", () => {
    render(logFace());
    expect(screen.getByText("2 days already have hours")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Keep their hours" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Log 8 hours" })).toBeEnabled();
    expect(screen.queryByText(/Their hours change/)).not.toBeInTheDocument();
  });

  it("replaced, counts every day and says what the days become", () => {
    const onReplace = jest.fn();
    const { rerender } = render(logFace({ onReplace }));
    fireEvent.click(screen.getByRole("button", { name: "Replace them" }));
    expect(onReplace).toHaveBeenCalledWith(true);

    rerender(logFace({ replace: true }));
    expect(screen.getByRole("button", { name: "Log 24 hours" })).toBeInTheDocument();
    expect(screen.getByText("Their hours change to 9:00 – 17:00.")).toBeInTheDocument();
  });

  it("has nothing to log when every picked day is kept", () => {
    render(logFace({ dates: ["2026-11-18"], hasHours: [day("2026-11-18", 480)] }));
    expect(screen.getByRole("button", { name: "Log hours" })).toBeDisabled();
  });

  it("says the time off a range leaves out", () => {
    render(logFace({ leftOut: ["Annual leave 23 – 27 Nov is left out"], hasHours: [] }));
    expect(screen.getByText("Annual leave 23 – 27 Nov is left out")).toBeInTheDocument();
  });
});

const fromField = () => document.querySelector('label[for="attendance-log-from-0"]')?.parentElement ?? null;

describe("a refused write", () => {
  it("puts an overlap under From, not in the form's line", () => {
    render(logFace({ error: { message: "This overlaps time already logged.", onFrom: true } }));
    const line = screen.getByText("This overlaps time already logged.");
    expect(fromField()).toContainElement(line);
  });

  it("keeps any other refusal in the form's line", () => {
    render(logFace({ error: { message: "Could not save." } }));
    expect(fromField()).not.toContainElement(screen.getByText("Could not save."));
  });
});

describe("the head of one picked day", () => {
  it("says a day of leave is time off, and any other day without hours is not a working day", () => {
    const { rerender } = render(logFace({ dates: ["2026-11-18"], offDays: true, onTimeOff: true }));
    expect(screen.getByText("On time off")).toBeInTheDocument();
    rerender(logFace({ dates: ["2026-11-18"], offDays: true }));
    expect(screen.getByText("Not a working day")).toBeInTheDocument();
  });
});

describe("copying a day", () => {
  const source = { ...day("2026-11-17"), loggedMinutes: 480, entries: [entry("2026-11-17", "09:00", "13:00", 240), entry("2026-11-17", "13:30", "17:30", 240)] };
  const copyFace = (replace: boolean) => (
    <CopyFace
      source={source}
      targets={["2026-11-18", "2026-11-19", "2026-11-20"]}
      offDays={false}
      hasHours={[day("2026-11-18", 480)]}
      replace={replace}
      onReplace={jest.fn()}
      error={null}
      busy={false}
      onSubmit={jest.fn()}
      onCancel={jest.fn()}
    />
  );

  it("shows the day's spans and counts the days that change", () => {
    const { rerender } = render(copyFace(false));
    expect(screen.getByText("9:00 – 13:00 · 13:30 – 17:30 · 8:00")).toBeInTheDocument();
    expect(screen.getByText("3 working days, picked on the right")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copy to 2 days" })).toBeInTheDocument();
    rerender(copyFace(true));
    expect(screen.getByRole("button", { name: "Copy to 3 days" })).toBeInTheDocument();
  });
});

describe("runsOf", () => {
  it("joins consecutive days and keeps a gap apart", () => {
    expect(runsOf(["2026-11-20", "2026-11-18", "2026-11-19", "2026-11-23"])).toEqual([
      ["2026-11-18", "2026-11-20"],
      ["2026-11-23", "2026-11-23"],
    ]);
  });
});

describe("a day left with no entries", () => {
  const dayFace = (loggedMinutes: number) => (
    <DayFace day={day("2026-11-18", loggedMinutes)} canLog onClose={jest.fn()} onEdit={jest.fn()} onAddTime={jest.fn()} onCopy={jest.fn()} />
  );

  it("offers Add time but nothing to copy", () => {
    const { rerender } = render(dayFace(480));
    expect(screen.getByRole("button", { name: "Copy to other days" })).toBeInTheDocument();
    rerender(dayFace(0));
    expect(screen.queryByRole("button", { name: "Copy to other days" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add time" })).toBeInTheDocument();
  });
});
