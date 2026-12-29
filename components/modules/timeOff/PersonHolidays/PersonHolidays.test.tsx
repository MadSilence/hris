import { fireEvent, render, screen } from "@testing-library/react";
import { PublicHolidayDayPart } from "@/api/modules/publicHolidays/holidays/dto";
import type { PersonHolidayCalendar } from "@/models/publicHolidays/holidayCalendars";
import type { UserPublicHoliday } from "@/models/publicHolidays/userHoliday";
import { partialMock } from "@/test/types";
import { PersonHolidays } from "./PersonHolidays";

let mockCalendar: PersonHolidayCalendar | undefined;
let mockHolidays: UserPublicHoliday[] = [];
const mockAsked = jest.fn();
jest.mock("@/components/modules/publicHolidays/data", () => ({ usePersonHolidayCalendar: () => ({ data: mockCalendar }) }));
jest.mock("@/components/modules/calendar/hooks/useUserPublicHolidays", () => ({
  useUserPublicHolidays: (args: unknown) => {
    mockAsked(args);
    return { data: mockHolidays, error: null };
  },
}));
jest.mock("@/components/providers/CompanyDataProvider/CompanyDataProvider", () => ({
  useCompanyData: () => ({ company: { workingDays: ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"] } }),
}));
jest.mock("@/components/modules/publicHolidays/CalendarMark", () => ({ CalendarMark: () => null }));

const day = (id: string, date: string, companyDay = false) =>
  partialMock<UserPublicHoliday>({
    id, name: id, holidayDate: date, endDate: date, dayPart: PublicHolidayDayPart.FullDay, companyDay,
    calendarName: companyDay ? null : "Lithuania",
  });

beforeEach(() => {
  mockAsked.mockClear();
  mockCalendar = partialMock<PersonHolidayCalendar>({ calendar: { id: "lt", name: "Lithuania", icon: null, countryCode: "LT", regionCode: null } });
  // A Wednesday, a Saturday and a company's Friday.
  mockHolidays = [day("Midsummer", "2026-06-24"), day("Assumption", "2026-08-15"), day("Summer Friday", "2026-07-10", true)];
});

describe("PersonHolidays", () => {
  it("opens the year, counting the calendar's holidays and not the company's days off", () => {
    render(<PersonHolidays userId="kate" />);
    fireEvent.click(screen.getByRole("button", { name: "Holidays of Lithuania" }));
    expect(screen.getByText("2 holidays, 1 on working days")).toBeInTheDocument();
  });

  it("asks for the year stepped to", () => {
    render(<PersonHolidays userId="kate" />);
    fireEvent.click(screen.getByRole("button", { name: "Holidays of Lithuania" }));
    fireEvent.click(screen.getByRole("button", { name: "Next year" }));
    expect(mockAsked).toHaveBeenLastCalledWith({ userId: "kate", year: new Date().getFullYear() + 1 });
  });

  it("speaks of company days off for a person with no public holidays", () => {
    mockCalendar = partialMock<PersonHolidayCalendar>({ calendar: null, noHolidays: true });
    mockHolidays = [day("Summer Friday", "2026-07-10", true)];
    render(<PersonHolidays userId="kate" />);
    fireEvent.click(screen.getByRole("button", { name: "Company days off" }));
    expect(screen.getByText("1 day off, 1 on working days")).toBeInTheDocument();
  });

  it("draws nothing to press for a reader the server refuses", () => {
    mockCalendar = undefined;
    render(<PersonHolidays userId="kate" />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});
