import { render } from "@testing-library/react";
import { CompanyCalendarBoard } from "./CompanyCalendarBoard";

// jsdom does no layout, so this pins what lets a month's name follow the scroll: an anchor no wider than its padding,
// and a month that cuts the words with `clip` (`hidden` would make the month the scroller the anchor sticks to).
describe("the months row", () => {
  it("lets each month's name stick to the left edge and cuts it at the month's end", () => {
    const { container } = render(
      <CompanyCalendarBoard
        range={{ start: new Date(2026, 10, 29), length: 10 }}
        scale="month"
        todayISO="2026-12-02"
        isNonWorkingDay={() => false}
        onExtend={() => {}}
        scrollTarget={{ iso: "2026-11-29", nonce: 0 }}
        onVisibleChange={() => {}}
        users={[]}
        marks={[]}
        decisions={{ canDecide: () => false, approve: () => {}, decline: () => {}, openFull: () => null }}
      />,
    );
    const labels = [...container.querySelectorAll<HTMLElement>("[data-month-label]")];
    expect(labels.map((l) => l.textContent)).toEqual(["November2026", "December2026"]);
    for (const label of labels) {
      expect(label).toHaveClass("sticky", "w-0", "overflow-visible");
      expect(label).not.toHaveClass("w-max");
      expect(label.parentElement).toHaveClass("overflow-clip");
      expect(label.parentElement).not.toHaveClass("overflow-hidden");
    }
  });
});

describe("the people column", () => {
  it("has a title over the names", () => {
    const { getByTestId } = render(
      <CompanyCalendarBoard
        range={{ start: new Date(2026, 10, 29), length: 10 }}
        scale="month"
        todayISO="2026-12-02"
        isNonWorkingDay={() => false}
        onExtend={() => {}}
        scrollTarget={{ iso: "2026-11-29", nonce: 0 }}
        onVisibleChange={() => {}}
        users={[]}
        marks={[]}
        decisions={{ canDecide: () => false, approve: () => {}, decline: () => {}, openFull: () => null }}
      />,
    );
    expect(getByTestId("calendar-person-title")).toHaveTextContent("Person");
  });
});
