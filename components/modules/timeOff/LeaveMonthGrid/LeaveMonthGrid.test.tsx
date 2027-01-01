import { useState } from "react";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LeaveDays, LeaveMonthGrid } from "./LeaveMonthGrid";

jest.mock("@/components/hooks/useCompanyToday", () => ({ useCompanyToday: () => "2027-01-15" }));

const weekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6;
const capsule = (container: HTMLElement, iso: string) =>
  container.querySelector(`[data-day="${iso}"]`)!.parentElement!.querySelector("[data-capsule]")!;

describe("LeaveMonthGrid", () => {
  it("draws the range as one capsule as tall as the cell, its round ends just outside the end circles", () => {
    const { container } = render(
      <LeaveMonthGrid year={2027} month={0} range={{ start: "2027-01-26", end: "2027-01-29" }} isNonWorking={weekend} />,
    );
    const start = capsule(container, "2027-01-26").className;
    const end = capsule(container, "2027-01-29").className;
    expect(start).toContain("rounded-l-pill");
    expect(start).toContain("left-[calc(50%-21px)]");
    expect(end).toContain("rounded-r-pill");
    expect(end).toContain("right-[calc(50%-21px)]");
    expect(capsule(container, "2027-01-27").className).not.toMatch(/rounded/);
    for (const c of [start, end]) expect(c).toContain("inset-y-0");
  });

  it("marks the company's today, whatever the reader's day is", () => {
    const { container } = render(<LeaveMonthGrid year={2027} month={0} range={null} isNonWorking={weekend} onDayClick={jest.fn()} />);
    const marked = [...container.querySelectorAll('[aria-current="date"]')].map((day) => day.getAttribute("data-day"));
    expect(marked).toEqual(["2027-01-15"]);
  });

  it("keeps the ends just outside the smaller circles of the two-month grid", () => {
    const { container } = render(
      <LeaveMonthGrid year={2027} month={0} size="sm" range={{ start: "2027-01-26", end: "2027-01-29" }} isNonWorking={weekend} />,
    );
    expect(capsule(container, "2027-01-26").className).toContain("left-[calc(50%-18px)]");
    expect(capsule(container, "2027-01-29").className).toContain("right-[calc(50%-18px)]");
  });
});

describe("LeaveMonthGrid — the keyboard", () => {
  const onDayClick = jest.fn();
  const onDayHover = jest.fn();
  const Picker = () => {
    const [month, setMonth] = useState(0);
    return (
      <LeaveMonthGrid
        year={2027}
        month={month}
        range={{ start: "2027-01-28", end: "2027-01-29" }}
        holidays={new Map([["2027-01-01", "New Year"]])}
        isNonWorking={weekend}
        onStep={(by) => setMonth((m) => m + by)}
        onDayClick={onDayClick}
        onDayHover={onDayHover}
      />
    );
  };
  const day = (iso: string) => document.querySelector<HTMLElement>(`button[data-day="${iso}"]`)!;

  it("keeps one day in the tab order and moves it with the arrows, into the next month too", async () => {
    const user = userEvent.setup();
    render(<Picker />);
    expect([...document.querySelectorAll("button[data-day][tabindex='0']")]).toEqual([day("2027-01-28")]);

    act(() => day("2027-01-28").focus());
    await user.keyboard("{ArrowRight}");
    expect(day("2027-01-29")).toHaveFocus();
    expect(onDayHover).toHaveBeenLastCalledWith("2027-01-29");
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("grid", { name: "February 2027" })).toBeInTheDocument();
    expect(day("2027-02-05")).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onDayClick).toHaveBeenCalledWith("2027-02-05");
  });

  it("says a day's whole date and holiday, and whether it is picked", () => {
    render(<Picker />);
    expect(day("2027-01-01")).toHaveAccessibleName("Friday, 1 January 2027: New Year");
    expect(day("2027-01-28").closest("[role=gridcell]")).toHaveAttribute("aria-selected", "true");
    expect(day("2027-01-27").closest("[role=gridcell]")).toHaveAttribute("aria-selected", "false");
  });

  it("tints the days that are time off already and says so on each", () => {
    render(
      <LeaveMonthGrid year={2027} month={0} range={null} isNonWorking={() => false} onDayClick={jest.fn()}
                      booked={[{ start: "2027-01-12", end: "2027-01-13" }]} />,
    );
    expect([...document.querySelectorAll("[data-booked]")].map((e) => e.getAttribute("data-booked")))
      .toEqual(["2027-01-12", "2027-01-13"]);
    expect(day("2027-01-12")).toHaveAccessibleName("Tuesday, 12 January 2027: already time off");
  });
});

describe("LeaveMonthGrid — the request window's booked days and holidays", () => {
  const dayOf = (container: HTMLElement, iso: string) => container.querySelector(`[data-day="${iso}"]`)!;

  it("draws a booked day in its leave's colour, and a click on it picks nothing", async () => {
    const onDayClick = jest.fn();
    const { container } = render(
      <LeaveMonthGrid year={2027} month={0} range={null} isNonWorking={() => false} onDayClick={onDayClick} lockBooked
                      booked={[
                        { start: "2027-01-12", end: "2027-01-13", color: "teal" },
                        { start: "2027-01-20", end: "2027-01-20", color: "berry", pending: true },
                      ]} />,
    );
    const approved = dayOf(container, "2027-01-12");
    expect(approved.tagName).toBe("SPAN");
    expect(approved.className).toContain("bg-leave-teal-fill");
    expect(approved).toHaveAttribute("data-booked-day", "approved");
    expect(dayOf(container, "2027-01-20").className).toContain("border-dashed");
    expect(container.querySelector("[data-booked]")).toBeNull();
    await userEvent.click(approved);
    expect(onDayClick).not.toHaveBeenCalled();
  });

  it("leaves a day whose other half is free to be picked", () => {
    const { container } = render(
      <LeaveMonthGrid year={2027} month={0} range={null} isNonWorking={() => false} onDayClick={jest.fn()} lockBooked
                      booked={[{ start: "2027-01-12", end: "2027-01-12", startPart: "FIRST_HALF", endPart: "FIRST_HALF" }]} />,
    );
    expect(dayOf(container, "2027-01-12").tagName).toBe("BUTTON");
  });

  it("marks a public holiday as a pale accent circle", () => {
    const { container } = render(
      <LeaveMonthGrid year={2027} month={0} range={null} isNonWorking={weekend} markHolidays frameless
                      holidays={new Map([["2027-01-06", "Epiphany"]])} />,
    );
    expect(dayOf(container, "2027-01-06").className).toContain("bg-accent-subtle");
    expect(dayOf(container, "2027-01-06").className).toContain("text-accent-text");
  });

  it("marks a public holiday on the request's own days too", () => {
    const { container } = render(
      <LeaveDays range={{ start: "2027-01-11", end: "2027-01-13" }} isNonWorking={weekend} holidays={new Set(["2027-01-06"])} />,
    );
    expect(dayOf(container, "2027-01-06").className).toContain("bg-accent-subtle");
  });
});
