import { act, fireEvent, render, screen } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { CalendarRemoval, HolidayWay } from "@/models/publicHolidays/holidayCalendars";
import { CALENDARS } from "@/test/fixtures/holidayWay";
import { RemoveCalendarDialog } from "./RemoveCalendarDialog";

let facts: CalendarRemoval;
let way: HolidayWay;
const hold = jest.fn();
jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: (request: unknown) => hold(request) }));
jest.mock("@/components/modules/publicHolidays/data", () => ({
  useCalendarRemoval: () => ({ data: facts, isError: false }),
  useHolidayWay: () => ({ data: { way } }),
  useInvalidateHolidays: () => jest.fn(),
}));

const official = { ...CALENDARS[0], name: "Estonia", official: true, version: 7 };
const own = { ...official, name: "Support team", official: false };
const press = async (name: string) => act(async () => { fireEvent.click(screen.getByRole("button", { name })); });
const lines = () => screen.getAllByRole("listitem").map((line) => line.textContent);

beforeEach(() => {
  jest.clearAllMocks();
  facts = { keeps: null, people: 15, holidays: 4, companyCalendar: "Lithuania" };
  way = "EVERYONE";
  hold.mockResolvedValue(true);
});

describe("RemoveCalendarDialog", () => {
  it("holds the removal with the version it was read at, then leaves", async () => {
    const onClose = jest.fn();
    const onRemoved = jest.fn();
    render(<RemoveCalendarDialog calendar={official} onClose={onClose} onRemoved={onRemoved} />);
    expect(lines()).toEqual([
      "15 people get the company’s calendar, Lithuania, from today",
      "Time off from today on is counted again",
      "Estonia stays in the list of countries",
    ]);
    await press("Remove");
    expect(hold).toHaveBeenCalledWith(expect.objectContaining({
      kind: "HOLIDAY_CALENDAR_REMOVE", targetId: official.id, payload: { version: 7 }, message: "Estonia removed",
    }));
    expect(onClose).toHaveBeenCalled();
    expect(onRemoved).toHaveBeenCalled();
  });

  it("names no calendar people move to unless everyone has the company's", () => {
    way = "BY_OFFICE";
    render(<RemoveCalendarDialog calendar={official} onClose={jest.fn()} />);
    expect(lines()[0]).toBe("15 people get their usual calendar again from today");
  });

  it("counts what goes with an own calendar nobody has", () => {
    facts = { ...facts, people: 0, holidays: 1 };
    render(<RemoveCalendarDialog calendar={own} onClose={jest.fn()} />);
    expect(lines()).toEqual(["1 holiday is deleted"]);
  });

  it.each([
    ["COMPANY_CALENDAR", /pick another one in Who gets what first/],
    ["COUNTRY_IN_USE", "People live in Estonia, so this calendar stays."],
  ] as const)("offers no button when it has to stay: %s", (keeps, text) => {
    facts = { ...facts, keeps };
    render(<RemoveCalendarDialog calendar={official} onClose={jest.fn()} />);
    expect(screen.getByText(text)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Remove" })).toBeNull();
  });

  it("stays open with the server's refusal", async () => {
    const onClose = jest.fn();
    hold.mockImplementation(async ({ onRefused }) => {
      onRefused({ status: ActionStatus.ERROR, errorMessage: "This page is out of date." });
      return false;
    });
    render(<RemoveCalendarDialog calendar={own} onClose={onClose} />);
    await press("Delete");
    expect(screen.getByText("This page is out of date.")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});
