import { fireEvent, render, screen } from "@testing-library/react";
import type { CalendarChoice } from "@/models/publicHolidays/holidayCalendars";
import { CALENDARS, CHOICES } from "@/test/fixtures/holidayWay";
import { CalendarField, type CalendarFieldProps } from "./CalendarField";
import { findCalendars } from "./calendarOptions";

jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: () => true }));
jest.mock("@/components/modules/publicHolidays/data", () => ({
  useCalendarChoices: () => ({ data: CHOICES, isLoading: false, isError: false }),
  useHolidayCalendars: () => ({ data: CALENDARS }),
}));
jest.mock("@/components/modules/publicHolidays/CreateCalendarDialog", () => ({
  CreateCalendarDialog: ({ onCreated }: { onCreated: (id: string, name: string) => void }) => (
    <button type="button" onClick={() => onCreated("new", "Support days")}>make it</button>
  ),
}));

const setup = (value: CalendarChoice | null, props: Partial<CalendarFieldProps> = {}) => {
  const onChange = jest.fn();
  render(<CalendarField aria-label="Calendar" value={value} onChange={onChange} {...props} />);
  return { onChange, field: screen.getByRole("combobox", { name: "Calendar" }) };
};
const rows = () => screen.getAllByRole("option").map((row) => row.textContent);
const press = (text: string) => fireEvent.click(screen.getAllByRole("option").find((row) => row.textContent?.startsWith(text))!);

describe("CalendarField", () => {
  it("names a country's calendar the company has, by its id or by its place", () => {
    const { field } = setup({ kind: "CALENDAR", calendarId: "by" });
    expect(field).toHaveValue("Germany · Bavaria");
    render(<CalendarField aria-label="Other" value={{ kind: "COUNTRY", countryCode: "DE", regionCode: "DE-BE" }} onChange={jest.fn()} />);
    expect(screen.getByRole("combobox", { name: "Other" })).toHaveValue("Germany · Berlin");
  });

  it("lists own calendars, the company's country once, then the other countries", () => {
    const { field } = setup({ kind: "CALENDAR", calendarId: "lt" });
    fireEvent.click(field);
    expect(rows()).toEqual(["Acme days", "Lithuania", "Estonia", "GermanyRegions"]);
    expect(screen.getByRole("option", { selected: true })).toHaveTextContent("Lithuania");
  });

  it("opens a country's regions in place and picks one", () => {
    const { field, onChange } = setup(null);
    fireEvent.click(field);
    press("Germany");
    expect(onChange).not.toHaveBeenCalled();
    expect(rows()).toEqual(expect.arrayContaining(["National holidays only9", "Bavaria13", "Berlin10"]));
    press("Berlin");
    expect(onChange).toHaveBeenCalledWith({ kind: "COUNTRY", countryCode: "DE", regionCode: "DE-BE" });
    expect(screen.queryByRole("option")).not.toBeInTheDocument();
  });

  it("finds a region by its name, and Enter picks it, not its country", () => {
    const { field, onChange } = setup(null);
    fireEvent.change(field, { target: { value: "bava" } });
    expect(rows()).toEqual(["Germany", "Bavaria13"]);
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith({ kind: "COUNTRY", countryCode: "DE", regionCode: "DE-BY" });
  });

  it("puts a country that starts with the typed text before one that only holds it", () => {
    const country = (code: string, name: string) => ({ ...CHOICES.countries[0], code, name, regions: [] });
    const choices = { ...CHOICES, countries: [country("PF", "French Polynesia"), country("PL", "Poland")] };
    const names = (query: string) => findCalendars(choices, query, []).countries.map((one) => one.country.name);
    expect(names("pol")).toEqual(["Poland", "French Polynesia"]);
    expect(names("")).toEqual(["French Polynesia", "Poland"]);
  });

  it("asks for a region and opens on them", () => {
    const { field, onChange } = setup(null, { regionOf: "DE" });
    expect(field).toHaveValue("Pick a region");
    fireEvent.click(field);
    const first = screen.getAllByRole("option").find((row) => row.textContent?.startsWith("National holidays only"));
    expect(field).toHaveAttribute("aria-activedescendant", first!.id);
    press("National holidays only");
    expect(onChange).toHaveBeenCalledWith({ kind: "COUNTRY", countryCode: "DE", regionCode: null });
  });

  it("offers the extra choices, and picks a calendar just made", () => {
    const { field, onChange } = setup({ kind: "NO_HOLIDAYS" }, { extra: [{ kind: "NO_HOLIDAYS", label: "No public holidays" }] });
    expect(field).toHaveValue("No public holidays");
    fireEvent.click(field);
    fireEvent.click(screen.getByRole("button", { name: "Make your own calendar" }));
    fireEvent.click(screen.getByRole("button", { name: "make it" }));
    expect(onChange).toHaveBeenCalledWith({ kind: "CALENDAR", calendarId: "new" });
  });
});
