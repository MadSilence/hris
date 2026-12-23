import { fireEvent, render, screen, within } from "@testing-library/react";
import { partialMock } from "@/test/types";
import type { Office } from "@/models/office";
import type { CompanyDaysOffYear, HolidayCalendar, HolidayWay } from "@/models/publicHolidays/holidayCalendars";
import { CALENDARS, CHOICES, SETTINGS } from "@/test/fixtures/holidayWay";
import { CalendarsTab } from "./CalendarsTab";

const add = jest.fn();
let offices: Office[];
jest.mock("@/components/modules/settings/modules/office/hooks/useOffice", () => ({
  useOffice: () => ({ data: offices, isPending: false }),
}));
jest.mock("@/components/modules/publicHolidays/data", () => ({
  useCalendarChoices: () => ({ data: { ...CHOICES, countries: CHOICES.countries.map((one) => ({ ...one, added: false })) }, isPending: false }),
  useCompanyDayImpact: () => ({}),
  useHolidayMutation: () => ({ isPending: false, error: null, mutate: add, mutateAsync: jest.fn() }),
}));

const NO_DAYS: CompanyDaysOffYear = { year: 2027, currentYear: 2027, days: [], people: 63, next: null };
const calendar = (over: Partial<HolidayCalendar>): HolidayCalendar => ({
  ...CALENDARS[0], id: "x", companyDefault: false, addedFor: null, givers: [], ...over,
});
const show = (calendars: HolidayCalendar[], way: HolidayWay = "EVERYONE", daysOff = NO_DAYS) =>
  render(<CalendarsTab calendars={calendars} way={{ ...SETTINGS, way, people: 63 }} daysOff={daysOff} />);
const giver = (by: HolidayCalendar["givers"][number]["by"], name: string | null, people = 1) => ({ by, ref: name, name, people });

beforeEach(() => {
  jest.clearAllMocks();
  offices = [];
});

describe("CalendarsTab", () => {
  it.each([
    ["BY_OFFICE", [giver("OFFICE", "Vilnius office"), giver("COMPANY", null)], "Vilnius office and everyone without an office"],
    ["BY_OFFICE", [giver("OFFICE", "Paris"), giver("OFFICE", "Lyon")], "Paris and Lyon offices"],
    ["BY_COUNTRY", [giver("COMPANY", null)], "Everyone without a home address"],
    ["EVERYONE", [giver("COMPANY", null), giver(null, null, 2)], "Everyone and 2 people picked by hand"],
    ["MIX", [giver("COUNTRY", "Poland"), giver("COMPANY", null)], "People who live in Poland and everyone else"],
    ["EVERYONE", [giver(null, null, 3)], "Picked person by person"],
    ["EVERYONE", [], "Nobody has it yet"],
  ] as const)("says who has a calendar: %s %#", (way, givers, line) => {
    show([calendar({ givers: [...givers] }), calendar({ id: "y", name: "Other", givers: [giver("TEAM", "Support")] })], way);
    expect(screen.getByText(line)).toBeInTheDocument();
  });

  it("searches only a long list, and shows matches alone", () => {
    const many = Array.from({ length: 10 }, (_, i) => calendar({ id: String(i), name: `Calendar ${i}` }));
    const { unmount } = show(many.slice(1));
    expect(screen.queryByRole("textbox")).toBeNull();
    unmount();
    show(many);
    const find = screen.getByRole("textbox", { name: "Find a calendar" });
    fireEvent.change(find, { target: { value: "calendar 7" } });
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    fireEvent.change(find, { target: { value: "Brazil" } });
    expect(screen.getByText("Nothing called “Brazil”")).toBeInTheDocument();
  });

  it("offers the company's country and its offices' when no calendar is left", () => {
    const [first, second] = CHOICES.countries.filter((one) => one.code !== CHOICES.companyCountry);
    offices = [
      partialMock<Office>({ id: "a", name: "Hub", country: first.code, archived: false }),
      partialMock<Office>({ id: "b", name: "Old", country: second?.code ?? "XX", archived: true }),
    ];
    show([]);
    fireEvent.click(screen.getByRole("button", { name: "Add all 2" }));
    expect(add.mock.calls[0][0]).toEqual([[{ countryCode: CHOICES.companyCountry }, { countryCode: first.code }]]);
    expect(screen.getByText("Hub office")).toBeInTheDocument();
  });

  it("starts a company without offices with its own country", () => {
    show([]);
    expect(screen.getByText(/No calendars yet, so nobody has public holidays/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Add all/ })).toBeNull();
  });

  it("counts a day off once, and opens the page of days off only when there are some", () => {
    const { unmount } = show([calendar({})]);
    expect(screen.getByRole("button", { name: "Add day off" })).toBeInTheDocument();
    unmount();
    const day = { ...partialMock<CompanyDaysOffYear["days"][number]>({ id: "b", name: "Break", from: "2027-12-27", to: "2027-12-31" }) };
    show([calendar({})], "EVERYONE", { ...NO_DAYS, days: [day, { ...day, id: "c", from: "2027-12-31", to: "2027-12-31" }], next: day });
    const row = screen.getAllByRole("listitem")[0];
    expect(within(row).getByText("5")).toBeInTheDocument();
    expect(within(row).getByText("days in 2027")).toBeInTheDocument();
    expect(within(row).getByRole("link")).toHaveAttribute("href", "/settings/time/public-holidays/company-days-off");
  });
});
