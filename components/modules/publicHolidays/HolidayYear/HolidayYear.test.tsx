import { fireEvent, render, screen } from "@testing-library/react";
import { HolidayYear, type YearDay } from "./HolidayYear";
import { YearStepper } from "./YearStepper";

const day = (part: Partial<YearDay>): YearDay => ({
  id: "h1", name: "St. John’s Day", from: "2027-06-24", to: "2027-06-24", half: false, companyDay: false, ...part,
});

describe("HolidayYear", () => {
  it("names a holiday, every day of a long one, and leaves the other days plain", () => {
    render(
      <HolidayYear year={2027} days={[day({}), day({ id: "h2", name: "Summer break", from: "2027-08-02", to: "2027-08-13" })]} />,
    );
    expect(screen.getByRole("button", { name: "St. John’s Day, Thursday, 24 June · Full day" })).toHaveTextContent("24");
    expect(screen.getAllByRole("button", { name: /^Summer break, .*12 days$/ })).toHaveLength(12);
    expect(screen.getAllByRole("button")).toHaveLength(13);
  });

  it("hands over the date of the day pressed, a holiday or not", () => {
    const onDayClick = jest.fn();
    render(<HolidayYear year={2027} days={[day({})]} onDayClick={onDayClick} />);
    fireEvent.click(screen.getByRole("button", { name: /^St. John/ }));
    fireEvent.click(screen.getByRole("button", { name: "25 June 2027" }));
    expect(onDayClick.mock.calls).toEqual([["2027-06-24"], ["2027-06-25"]]);
  });

  it("opens the card on a tap when the year is only read, and says where a moved day comes from", async () => {
    render(<HolidayYear year={2027} days={[day({ from: "2027-12-27", to: "2027-12-27", movedFrom: "2027-12-26" })]} />);
    fireEvent.click(screen.getByRole("button", { name: /^St. John/ }));
    expect((await screen.findAllByText("Moved from Sun, 26 Dec")).length).toBeGreaterThan(0);
  });

  it("explains half days and company days only in a year that has them", () => {
    const { rerender } = render(<HolidayYear year={2027} days={[day({})]} />);
    expect(screen.queryByText("Company day off")).not.toBeInTheDocument();
    rerender(<HolidayYear year={2027} days={[day({ half: true }), day({ id: "c", companyDay: true, from: "2027-05-14", to: "2027-05-14" })]} />);
    expect(screen.getByText("Company day off")).toBeInTheDocument();
    expect(screen.getByText("Half day")).toBeInTheDocument();
  });
});

describe("YearStepper", () => {
  it("steps by one and stops at the ends", () => {
    const onChange = jest.fn();
    render(<YearStepper year={2027} onChange={onChange} max={2027} />);
    fireEvent.click(screen.getByRole("button", { name: "Previous year" }));
    expect(onChange).toHaveBeenCalledWith(2026);
    expect(screen.getByRole("button", { name: "Next year" })).toBeDisabled();
  });
});
