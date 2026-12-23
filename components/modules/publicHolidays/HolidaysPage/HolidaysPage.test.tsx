import { fireEvent, render, screen } from "@testing-library/react";
import type { HolidayWaySettings } from "@/models/publicHolidays/holidayCalendars";
import { CALENDARS, SETTINGS } from "@/test/fixtures/holidayWay";
import { HolidaysPage } from "./HolidaysPage";

let tab: string;
let way: { data?: HolidayWaySettings; isError: boolean; error?: Error; refetch: jest.Mock };
const refetch = jest.fn();
jest.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(tab), useRouter: () => ({}) }));
jest.mock("@/components/modules/publicHolidays/FirstOpening", () => ({ FirstOpening: () => <p>first opening</p> }));
jest.mock("@/components/modules/publicHolidays/WhoGetsWhat", () => ({ WhoGetsWhat: () => <p>who gets what</p> }));
jest.mock("@/components/modules/publicHolidays/CalendarsTab", () => ({ CalendarsTab: () => <p>calendars</p> }));
jest.mock("@/components/modules/publicHolidays/data", () => ({
  useHolidayWay: () => way,
  useHolidayCalendars: () => ({ data: CALENDARS, isError: false }),
  useCompanyDaysOff: () => ({ isError: false }),
}));

beforeEach(() => {
  tab = "";
  way = { data: { ...SETTINGS, way: "EVERYONE" }, isError: false, refetch };
});

describe("HolidaysPage", () => {
  it("keeps the tab in the address", () => {
    const { unmount } = render(<HolidaysPage />);
    expect(screen.getByText("calendars")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Who gets what" })).toHaveAttribute("href", "/settings/time/public-holidays?tab=who");
    unmount();
    tab = "tab=who";
    render(<HolidaysPage />);
    expect(screen.getByText("who gets what")).toBeInTheDocument();
  });

  it("asks only for the way until there is one", () => {
    way = { ...way, data: { ...SETTINGS, way: null } };
    render(<HolidaysPage />);
    expect(screen.getByText("first opening")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add calendar" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Who gets what" })).toBeNull();
  });

  it("reads again what did not load", () => {
    way = { isError: true, error: new Error("down"), refetch };
    render(<HolidaysPage />);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(refetch).toHaveBeenCalled();
  });
});
