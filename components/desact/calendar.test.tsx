import { fireEvent, render, screen } from "@testing-library/react";
import { resetDisplayPreferences, setDisplayPreferences } from "@/lib/date";
import { Calendar } from "./calendar";

const nov = (d: number) => new Date(2026, 10, d);
const day = (iso: string) => document.querySelector<HTMLButtonElement>(`[data-day="${iso}"]`)!;

/** Range: accent circles at the ends, the band centre to centre. */
describe("Calendar — a range", () => {
  it("fills the two ends and bands the days between", () => {
    render(<Calendar mode="range" selected={{ from: nov(3), to: nov(5) }} onSelect={() => {}} defaultMonth={nov(1)} />);
    expect(day("2026-11-03").className).toContain("bg-accent");
    expect(day("2026-11-05").className).toContain("bg-accent");
    expect(day("2026-11-04").dataset.inRange).toBe("true");
    expect(day("2026-11-06").dataset.inRange).toBeUndefined();
  });

  it("runs the band to the day under the pointer while the second date is still to come", () => {
    render(<Calendar mode="range" selected={{ from: nov(3) }} onSelect={() => {}} defaultMonth={nov(1)} />);
    fireEvent.mouseEnter(day("2026-11-12"));
    expect(day("2026-11-12").dataset.previewEnd).toBe("true");
    expect(day("2026-11-08").dataset.inRange).toBe("true");
  });

  it("brings the band in from the left edge when the range began in the month before", () => {
    render(<Calendar mode="range" selected={{ from: new Date(2026, 9, 28), to: nov(4) }} onSelect={() => {}} defaultMonth={nov(1)} />);
    // November 2026 starts on a Sunday, so a Monday-first grid has six blank cells before it, each carrying the band.
    const firstRow = screen.getAllByRole("row")[1];
    expect(firstRow.querySelectorAll("[aria-hidden] > span").length).toBeGreaterThan(0);
    expect(day("2026-11-01").dataset.inRange).toBe("true");
  });

  it("draws the range as one capsule whose round ends sit just outside the end circles", () => {
    render(<Calendar mode="range" selected={{ from: nov(3), to: nov(5) }} onSelect={() => {}} defaultMonth={nov(1)} />);
    const capsule = (iso: string) => day(iso).parentElement!.querySelector("[data-capsule]")!;
    expect(capsule("2026-11-03").className).toMatch(/left-\[calc\(50%-21px\)\].*rounded-l-pill|rounded-l-pill.*left-\[calc\(50%-21px\)\]/);
    expect(capsule("2026-11-05").className).toMatch(/rounded-r-pill/);
    expect(capsule("2026-11-05").className).toContain("right-[calc(50%-21px)]");
    expect(capsule("2026-11-04").className).not.toMatch(/rounded/);
    expect(capsule("2026-11-04").getAttribute("data-capsule")).toBe("middle");
  });

  it("puts days off on a grey tile, but not inside the range", () => {
    // Outside a company the days off are Saturday and Sunday: 7 and 8 Nov 2026.
    render(<Calendar mode="range" selected={{ from: nov(6), to: nov(7) }} onSelect={() => {}} defaultMonth={nov(1)} />);
    expect(day("2026-11-08").parentElement).toHaveAttribute("data-day-off", "true");
    expect(day("2026-11-07").parentElement).not.toHaveAttribute("data-day-off");
    expect(day("2026-11-09").parentElement).not.toHaveAttribute("data-day-off");
  });

  it("draws only the month's own days", () => {
    render(<Calendar mode="single" onSelect={() => {}} defaultMonth={nov(1)} />);
    expect(day("2026-10-31")).toBeNull();
    expect(day("2026-12-01")).toBeNull();
  });
});

describe("Calendar — a single day", () => {
  it("greys and refuses the days outside the field's bounds", () => {
    const onSelect = jest.fn();
    render(<Calendar mode="single" onSelect={onSelect} defaultMonth={nov(1)} isDisabled={(d) => d < nov(19)} />);
    expect(day("2026-11-18").className).toContain("text-disabled");
    fireEvent.click(day("2026-11-18"));
    expect(onSelect).not.toHaveBeenCalled();
    fireEvent.click(day("2026-11-20"));
    expect(onSelect).toHaveBeenCalledWith(nov(20));
  });

  it("turns into a grid of years from the year, and back to that year's days on a click", () => {
    render(<Calendar mode="single" selected={nov(14)} onSelect={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Year" }));
    fireEvent.click(screen.getByRole("option", { name: "2031" }));
    expect(day("2031-11-14")).not.toBeNull();
  });

  it("offers Today and Clear in the footer", () => {
    const onToday = jest.fn();
    const onClear = jest.fn();
    render(<Calendar mode="single" onSelect={() => {}} onToday={onToday} onClear={onClear} />);
    fireEvent.click(screen.getByRole("button", { name: "Today" }));
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(onToday).toHaveBeenCalled();
    expect(onClear).toHaveBeenCalled();
  });
});

describe("Calendar — today", () => {
  beforeAll(() => jest.useFakeTimers({ now: new Date(2026, 10, 18, 9, 0, 0) }));
  afterAll(() => jest.useRealTimers());

  it("is a tint without a ring — the ring means picked", () => {
    render(<Calendar mode="single" onSelect={() => {}} defaultMonth={nov(1)} />);
    expect(day("2026-11-18")).toHaveAttribute("data-today", "true");
    expect(day("2026-11-18").className).toContain("bg-accent-muted");
    expect(day("2026-11-18").className).not.toContain("ring");
  });

  it("is the reader's day, not the browser's", () => {
    // Fourteen hours ahead of UTC: at noon there it is already the 19th.
    jest.setSystemTime(new Date("2026-11-18T12:00:00Z"));
    setDisplayPreferences({ timeZone: "Pacific/Kiritimati" });
    render(<Calendar mode="single" onSelect={() => {}} defaultMonth={nov(1)} />);
    resetDisplayPreferences();
    expect(day("2026-11-19")).toHaveAttribute("data-today", "true");
    expect(day("2026-11-18")).not.toHaveAttribute("data-today");
  });
});
