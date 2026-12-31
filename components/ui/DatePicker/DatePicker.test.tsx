import { fireEvent, render, screen } from "@testing-library/react";
import { DatePicker } from "./DatePicker";
import { DateRangePicker } from "./DateRangePicker";
import { resetDisplayPreferences, setDisplayPreferences } from "@/lib/date";

/** The one date field takes a typed date, and the picker opens from it. */
describe("DatePicker", () => {
  it("keeps a typed date on Enter", () => {
    const onChange = jest.fn();
    render(<DatePicker value="" onChange={onChange} ariaLabel="Valid until" />);
    const field = screen.getByRole("textbox", { name: "Valid until" });
    fireEvent.change(field, { target: { value: "14.03.2031" } });
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("2031-03-14");
  });

  it("goes back to the last value when what was typed is not a date", () => {
    const onChange = jest.fn();
    render(<DatePicker value="2031-03-14" onChange={onChange} ariaLabel="Valid until" />);
    const field = screen.getByRole("textbox", { name: "Valid until" });
    fireEvent.change(field, { target: { value: "soon" } });
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onChange).not.toHaveBeenCalled();
    expect(field).toHaveValue("14 Mar 2031");
  });

  it.each(["Pacific/Pago_Pago", "Pacific/Kiritimati"])("shows the chosen day to somebody whose own zone is %s", (timeZone) => {
    setDisplayPreferences({ timeZone });
    render(<DatePicker value="1990-04-03" onChange={jest.fn()} ariaLabel="Date of birth" />);
    expect(screen.getByRole("textbox", { name: "Date of birth" })).toHaveValue("3 Apr 1990");
    setDisplayPreferences({ timeZone: null });
  });

  it("refuses a typed date outside its bounds", () => {
    const onChange = jest.fn();
    render(<DatePicker value="" onChange={onChange} min="2031-01-01" ariaLabel="From" />);
    const field = screen.getByRole("textbox", { name: "From" });
    fireEvent.change(field, { target: { value: "14.03.2030" } });
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("DateRangePicker", () => {
  it("reads both ends from what was typed", () => {
    const onChange = jest.fn();
    render(<DateRangePicker value={null} onChange={onChange} ariaLabel="Period" />);
    const field = screen.getByRole("textbox", { name: "Period" });
    fireEvent.change(field, { target: { value: "11 Jan 2027 – 22 Jan 2027" } });
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith({ start: "2027-01-11", end: "2027-01-22" });
  });

  it("writes the year once when both ends share it", () => {
    render(<DateRangePicker value={{ start: "2027-01-11", end: "2027-01-22" }} onChange={jest.fn()} ariaLabel="Period" />);
    expect(screen.getByRole("textbox", { name: "Period" })).toHaveValue("11 Jan – 22 Jan 2027");
  });

  it("opens an empty field on the January of the year it is given", () => {
    const year = new Date().getFullYear() + 1;
    render(<DateRangePicker value={null} onChange={jest.fn()} openOnYear={year} ariaLabel="Period" />);
    fireEvent.click(screen.getByRole("textbox", { name: "Period" }));
    expect(screen.getByRole("grid", { name: `January ${year}` })).toBeInTheDocument();
  });

  it("writes one day as one date", () => {
    render(<DateRangePicker value={{ start: "2027-06-24", end: "2027-06-24" }} onChange={jest.fn()} ariaLabel="Period" />);
    expect(screen.getByRole("textbox", { name: "Period" })).toHaveValue("24 Jun 2027");
  });

  it("takes one typed date only where one day is an answer", () => {
    const [one, span] = [jest.fn(), jest.fn()];
    render(
      <>
        <DateRangePicker singleDay value={null} onChange={one} ariaLabel="Date" />
        <DateRangePicker value={null} onChange={span} ariaLabel="Period" />
      </>,
    );
    for (const name of ["Date", "Period"]) {
      const field = screen.getByRole("textbox", { name });
      fireEvent.change(field, { target: { value: "24 Jun 2027" } });
      fireEvent.keyDown(field, { key: "Enter" });
    }
    expect(one).toHaveBeenCalledWith({ start: "2027-06-24", end: "2027-06-24" });
    expect(span).not.toHaveBeenCalled();
  });
});

/** At noon UTC it is already the 19th fourteen hours ahead: the reader's day and the browser's differ. */
describe("Today for a reader whose zone is not the browser's", () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: new Date("2026-11-18T12:00:00Z") });
    setDisplayPreferences({ timeZone: "Pacific/Kiritimati" });
  });
  afterEach(() => {
    resetDisplayPreferences();
    jest.useRealTimers();
  });

  it("is offered by the field's bounds on the reader's day", () => {
    const onChange = jest.fn();
    render(<DatePicker value="" onChange={onChange} min="2026-11-19" ariaLabel="From" />);
    fireEvent.click(screen.getByRole("textbox", { name: "From" }));
    fireEvent.click(screen.getByRole("button", { name: "Today" }));
    expect(onChange).toHaveBeenCalledWith("2026-11-19");
  });

  it("starts a range on the reader's day", () => {
    const onChange = jest.fn();
    render(<DateRangePicker value={null} onChange={onChange} singleDay ariaLabel="Period" />);
    fireEvent.click(screen.getByRole("textbox", { name: "Period" }));
    fireEvent.click(screen.getByRole("button", { name: "Today" }));
    expect(onChange).toHaveBeenCalledWith({ start: "2026-11-19", end: "2026-11-19" });
  });
});
