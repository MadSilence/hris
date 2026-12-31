import { act, fireEvent, render, screen } from "@testing-library/react";
import type { CalendarChoices, CountryOption } from "@/models/publicHolidays/holidayCalendars";
import { AddCalendarsDialog } from "./AddCalendarsDialog";

const country = (over: Partial<CountryOption>): CountryOption => ({
  code: "LT", name: "Lithuania", holidays: 16, regions: [], added: false, people: 0, ...over,
});
const CHOICES: CalendarChoices = {
  own: [], companyCountry: "LT", year: 2027,
  countries: [
    country({ added: true, people: 3 }),
    country({ code: "DE", name: "Germany", holidays: 9, regions: [
      { code: "DE-BY", name: "Bavaria", holidays: 13, added: false },
      { code: "DE-BE", name: "Berlin", holidays: 10, added: false },
    ] }),
    country({ code: "EE", name: "Estonia", holidays: 12, people: 1 }),
    country({ code: "PT", name: "Portugal", holidays: 14 }),
  ],
};

const add = jest.fn();
let refusal: (Error & { code?: string }) | null = null;
jest.mock("@/components/modules/publicHolidays/data", () => ({
  useCalendarChoices: () => ({ data: CHOICES, isError: false }),
  useHolidayMutation: () => ({ isPending: false, error: refusal, reset: jest.fn(), mutateAsync: add }),
}));

const onOpenChange = jest.fn();
const show = () => render(<AddCalendarsDialog open onOpenChange={onOpenChange} onMakeOwn={jest.fn()} />);
const tick = (name: string) => fireEvent.click(screen.getByRole("checkbox", { name }));
const press = async (name: string) => act(async () => { fireEvent.click(screen.getByRole("button", { name })); });
const pickRegion = (name: RegExp) => {
  fireEvent.click(screen.getByRole("combobox", { name: "Regions of Germany" }));
  fireEvent.click(screen.getByRole("option", { name }));
};

beforeEach(() => {
  jest.clearAllMocks();
  refusal = null;
  add.mockResolvedValue([]);
});

describe("AddCalendarsDialog", () => {
  it("adds several countries at once, and nothing before one is ticked", async () => {
    show();
    expect(screen.getByRole("button", { name: "Add calendar" })).toBeDisabled();
    tick("Estonia");
    tick("Portugal");
    await press("Add 2 calendars");
    expect(add).toHaveBeenCalledWith([[{ countryCode: "EE" }, { countryCode: "PT" }]]);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("offers a country the company has as added", () => {
    show();
    expect(screen.getByRole("checkbox", { name: "Lithuania" })).toBeDisabled();
  });

  it("puts picked regions in place of the national holidays, which can be ticked back", async () => {
    show();
    tick("Germany");
    pickRegion(/Bavaria/);
    pickRegion(/Berlin/);
    expect(screen.getByText("2 regions")).toBeInTheDocument();
    pickRegion(/National holidays only/);
    await press("Add 3 calendars");
    expect(add).toHaveBeenCalledWith([[
      { countryCode: "DE", regionCode: "DE-BY" }, { countryCode: "DE", regionCode: "DE-BE" }, { countryCode: "DE" },
    ]]);
  });

  it("finds a country by its region, and says when nothing matches", () => {
    show();
    const find = screen.getByRole("textbox", { name: "Find a country" });
    fireEvent.change(find, { target: { value: "bavar" } });
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    fireEvent.change(find, { target: { value: "Atlantis" } });
    expect(screen.getByText("Nothing called “Atlantis”")).toBeInTheDocument();
  });

  it("names the country whose holidays did not load only when it is certain", () => {
    refusal = Object.assign(new Error("The source is down"), { code: "PHT00004" });
    show();
    tick("Portugal");
    expect(screen.getByRole("alert")).toHaveTextContent("We couldn’t load the holidays of Portugal.");
    expect(screen.getByRole("button", { name: "Try again" })).toBeEnabled();
    tick("Estonia");
    expect(screen.getByRole("alert")).toHaveTextContent("The source is down");
  });

  it("keeps what was ticked on Esc, and drops it at once on Cancel", async () => {
    show();
    tick("Estonia");
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onOpenChange).not.toHaveBeenCalled();
    await press("Cancel");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
