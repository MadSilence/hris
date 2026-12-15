import { render } from "@testing-library/react";
import { LeaveMonthGrid } from "./LeaveMonthGrid";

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

  it("keeps the ends just outside the smaller circles of the two-month grid", () => {
    const { container } = render(
      <LeaveMonthGrid year={2027} month={0} size="sm" range={{ start: "2027-01-26", end: "2027-01-29" }} isNonWorking={weekend} />,
    );
    expect(capsule(container, "2027-01-26").className).toContain("left-[calc(50%-18px)]");
    expect(capsule(container, "2027-01-29").className).toContain("right-[calc(50%-18px)]");
  });
});
