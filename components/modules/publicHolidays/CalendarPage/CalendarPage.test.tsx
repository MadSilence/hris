import { act, configure, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { NotFoundError } from "@/components/clients/exceptions";
import { ActionStatus } from "@/components/models/ActionStatus";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import type { PublicHoliday } from "@/models/publicHolidays/holiday";
import type { CalendarHolder, HolidayCalendar, LeaveImpact } from "@/models/publicHolidays/holidayCalendars";
import { CalendarPage } from "./CalendarPage";
import { aCalendar, aHolder, aHoliday } from "./fixtures";

// A year is hundreds of buttons, and checking each for being hidden takes seconds.
configure({ defaultHidden: true });

let tab = "";
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
  usePathname: () => "/settings/time/public-holidays/cal",
  useSearchParams: () => new URLSearchParams(tab ? { tab } : {}),
}));

type Store = {
  calendar?: HolidayCalendar;
  error?: Error;
  years: Record<number, PublicHoliday[]>;
  people: CalendarHolder[];
  hidden: number;
  impact: LeaveImpact;
  keeps?: "COMPANY_CALENDAR" | "COUNTRY_IN_USE" | null;
};
let store: Store;
let refusal: Error | null;
const sent = jest.fn();

jest.mock("@/components/modules/publicHolidays/data", () => {
  const react = jest.requireActual<typeof import("react")>("react");
  const read = <T,>(data: T | undefined, error: Error | null = null) => ({
    data, error, isError: error !== null, isLoading: data === undefined && !error, refetch: jest.fn(),
  });
  return {
    useInvalidateHolidays: () => jest.fn(),
    useHolidayCalendar: () => read(store.calendar, store.error ?? null),
    useCalendarHolidays: (_id: string, year: number, enabled = true) => read(enabled ? (store.years[year] ?? []) : undefined),
    useCalendarHolders: () => read({ people: store.people, hidden: store.hidden }),
    useHolidayDeleteImpact: () => read(store.impact),
    useCalendarRemoval: () => read({ keeps: store.keeps ?? null }),
    useHolidayMutation: (name: string) => {
      const [error, setError] = react.useState<Error | null>(null);
      const mutateAsync = async (args: unknown[]) => {
        sent(name, args);
        if (refusal) {
          setError(refusal);
          throw refusal;
        }
      };
      return { mutateAsync, mutate: (args: unknown[]) => void mutateAsync(args).catch(() => undefined), error, isPending: false, reset: () => setError(null) };
    },
  };
});
jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: jest.fn() }));
jest.mock("@/components/modules/publicHolidays/CopyCalendarDialog", () => ({ CopyCalendarDialog: () => null }));
jest.mock("@/components/modules/publicHolidays/RemoveCalendarDialog", () => ({
  ...jest.requireActual<object>("@/components/modules/publicHolidays/RemoveCalendarDialog/EffectLines"),
  RemoveCalendarDialog: ({ calendar }: { calendar: HolidayCalendar | null }) => (calendar ? <p>removing {calendar.name}</p> : null),
}));
jest.mock("@/components/modules/publicHolidays/CalendarField", () => ({
  CalendarField: ({ onChange, extra }: { onChange: (c: { kind: string; calendarId?: string }) => void; extra?: { kind: string; label: string }[] }) => (
    <>
      <button type="button" onClick={() => onChange({ kind: "CALENDAR", calendarId: "other" })}>Other</button>
      <button type="button" onClick={() => onChange({ kind: "CALENDAR", calendarId: "cal" })}>Same</button>
      {extra?.map((one) => <button key={one.kind} type="button" onClick={() => onChange(one)}>{one.label}</button>)}
    </>
  ),
}));
jest.mock("./FeedLinkRow", () => ({ FeedLinkRow: () => null }));
jest.mock("./AddPeopleDialog", () => ({ AddPeopleDialog: () => null }));
jest.mock("@/components/auth/AccessDenied", () => ({ AccessDenied: () => <p>no access</p> }));
let manages = true;
jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: () => manages }));

const hold = holdWithUndo as jest.MockedFunction<typeof holdWithUndo>;
const open = () => render(<CalendarPage calendarId="cal" />);
/** By its label or its text: working out the accessible name of every day of a year takes seconds under load. */
const press = (name: string | RegExp) => {
  const found = [...document.querySelectorAll("button")].filter((button) => {
    const label = button.getAttribute("aria-label") ?? button.textContent?.trim() ?? "";
    return typeof name === "string" ? label === name : name.test(label);
  });
  expect(found.map((button) => button.textContent)).toHaveLength(1);
  fireEvent.click(found[0]);
};

beforeEach(() => {
  tab = "";
  refusal = null;
  manages = true;
  store = { calendar: aCalendar(), years: { 2027: [aHoliday()] }, people: [], hidden: 0, impact: { people: 33, peopleWithLeave: 3, days: 1 } };
  sent.mockClear();
  hold.mockReset().mockResolvedValue(true);
});

describe("the Details tab", () => {
  it("offers no file to download", () => {
    tab = "details";
    open();
    expect(screen.getByText("In a calendar app")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Export" })).toBeNull();
  });
});

describe("removing a calendar", () => {
  it.each([
    ["COUNTRY_IN_USE", "People live in"],
    ["COMPANY_CALENDAR", "This is your company’s calendar."],
  ] as const)("says why it stays in place of the button: %s", (keeps, why) => {
    tab = "details";
    store.calendar = aCalendar({ official: true });
    store.keeps = keeps;
    open();
    expect(screen.getByText(new RegExp(why))).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Remove" })).not.toBeInTheDocument();
  });
});

describe("the Holidays tab", () => {
  it("opens on the company's year and counts it against the working week", () => {
    store.years[2027] = [aHoliday(), aHoliday({ id: "h2", name: "New Year", holidayDate: "2027-05-01", endDate: "2027-05-01" })];
    open();
    const totals = screen.getByRole("group", { name: "The year in numbers" });
    expect(totals).toHaveTextContent("2holidays in 2027");
    expect(totals).toHaveTextContent("1on a working day");
    expect(totals).toHaveTextContent("1on a weekend");
  });

  it("only shows a year that has ended", () => {
    store.years[2026] = [aHoliday({ calendarYear: 2026, holidayDate: "2026-06-24", endDate: "2026-06-24" })];
    open();
    press("Previous year");
    expect(screen.getByRole("note")).toHaveTextContent("2026 has ended, so its holidays can’t be changed.");
    expect(screen.queryByRole("group", { name: "The year in numbers" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add holidays" })).not.toBeInTheDocument();
    press(/^Midsummer/);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("copies last year into an empty one", () => {
    open();
    press("Next year");
    expect(screen.getByRole("note")).toHaveTextContent("No holidays in 2028 yet.");
    press("Copy from 2027");
    expect(sent).toHaveBeenCalledWith("copyLastYearAction", ["cal", 2028]);
  });

  it("offers no copy when last year is empty too", () => {
    store.years = {};
    open();
    expect(screen.getByRole("note")).toHaveTextContent("No holidays yet. Click a day in the calendar or press Add holidays.");
    expect(screen.queryByRole("button", { name: /^Copy from/ })).not.toBeInTheDocument();
    press("Next year");
    expect(screen.getByRole("note")).toHaveTextContent("No holidays in 2028 yet.");
  });

  it("lets nobody edit a country's holidays, and waits for a year not announced", () => {
    store.calendar = aCalendar({ official: true, name: "Lithuania", countryCode: "LT", icon: null });
    open();
    press(/^Midsummer/);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    press("Next year");
    expect(screen.getByRole("note")).toHaveTextContent("The holidays of 2028 are not announced yet.");
    expect(screen.queryByRole("button", { name: /^Copy from/ })).not.toBeInTheDocument();
  });
});

describe("Add holidays", () => {
  const nameFields = () => within(screen.getByRole("dialog")).getAllByRole("textbox", { name: "Name" });

  it("sends the filled lines and leaves the empty one out", async () => {
    open();
    press("25 June 2027");
    fireEvent.change(nameFields()[0], { target: { value: "  Day after  " } });
    press("Add another");
    press("Add 1 holiday");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(sent.mock.calls).toEqual([
      ["addHolidaysAction", ["cal", [{ name: "Day after", from: "2027-06-25", to: "2027-06-25", dayPart: "FULL_DAY" }]]],
    ]);
  });

  it("asks for the missing half of a line instead of dropping it", () => {
    open();
    press("25 June 2027");
    press("Add 1 holiday");
    expect(screen.getByText("Enter a name")).toBeInTheDocument();
    expect(sent).not.toHaveBeenCalled();
  });

  it("stays open with what was typed when the server refuses", async () => {
    refusal = new Error("Two holidays on one day");
    open();
    press("25 June 2027");
    fireEvent.change(nameFields()[0], { target: { value: "Day after" } });
    await act(async () => press("Add 1 holiday"));
    expect(screen.getByRole("dialog")).toHaveTextContent("Two holidays on one day");
    expect(nameFields()[0]).toHaveValue("Day after");
  });
});

describe("one holiday", () => {
  it("is edited by its own date, not the day it was moved to", async () => {
    store.years[2027] = [aHoliday({ holidayDate: "2027-12-26", endDate: "2027-12-26", observedDate: "2027-12-27" })];
    open();
    press(/^Midsummer, Monday, 27 December/);
    fireEvent.change(screen.getByRole("textbox", { name: "Name" }), { target: { value: "Boxing Day" } });
    await act(async () => press("Save"));
    expect(sent).toHaveBeenCalledWith("updateHolidayAction", [
      "cal", "h1", { name: "Boxing Day", from: "2027-12-26", to: "2027-12-26", dayPart: "FULL_DAY", version: 7 },
    ]);
  });

  it("says what deleting it changes, then deletes that version", async () => {
    open();
    press(/^Midsummer/);
    press("Delete");
    const asked = screen.getByRole("alertdialog");
    expect(asked).toHaveTextContent("Thursday, 24 June 2027 becomes a working day");
    expect(asked).toHaveTextContent("33 people lose this day off");
    expect(asked).toHaveTextContent("3 people have time off that day. It takes 1 more day from their balance");
    await act(async () => press("Delete"));
    expect(sent).toHaveBeenCalledWith("deleteHolidayAction", ["cal", "h1", 7]);
  });

  it("does not call a weekend a working day", () => {
    store.years[2027] = [aHoliday({ holidayDate: "2027-05-01", endDate: "2027-05-01" })];
    store.impact = { people: 1, peopleWithLeave: 0, days: 0 };
    open();
    press(/^Midsummer/);
    press("Delete");
    expect(screen.getByRole("alertdialog")).not.toHaveTextContent("becomes a working day");
    expect(screen.getByRole("alertdialog")).toHaveTextContent("1 person loses this day off");
  });
});

describe("the People tab", () => {
  beforeEach(() => {
    tab = "people";
    store.people = [aHolder("p1", "Daniel Cole"), aHolder("p2", "James Kim", { givenBy: null })];
  });

  it("says a calendar comes from the country somebody lives in without naming it", () => {
    open();
    expect(screen.getByText("Country they live in")).toBeInTheDocument();
    expect(screen.getByText("Picked by hand")).toBeInTheDocument();
  });

  it("takes several people off in one held change", async () => {
    open();
    fireEvent.click(screen.getByRole("checkbox", { name: "Select everyone" }));
    press("Remove");
    await act(async () => fireEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Remove" })));
    expect(hold).toHaveBeenCalledTimes(1);
    expect(hold.mock.calls[0][0]).toMatchObject({
      kind: "HOLIDAY_CALENDAR_PICK",
      targetId: "p1",
      payload: { personIds: ["p1", "p2"], choice: { kind: "NO_HOLIDAYS" } },
      message: "2 people have no public holidays now",
    });
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("keeps the window and shows a refusal", async () => {
    hold.mockImplementation(async ({ onRefused }) => {
      onRefused?.({ status: ActionStatus.ERROR, errorMessage: "You cannot change this person" });
      return false;
    });
    open();
    press("Remove Daniel Cole from Support team");
    await act(async () => fireEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Remove" })));
    expect(screen.getByRole("alertdialog")).toHaveTextContent("You cannot change this person");
  });

  it("offers the usual calendar only to somebody whose calendar was picked by hand", async () => {
    open();
    press("Change calendar for Daniel Cole");
    expect(screen.queryByRole("button", { name: "The calendar they get automatically" })).not.toBeInTheDocument();
    press("Same");
    expect(screen.getByRole("button", { name: "Change calendar" })).toBeDisabled();
    press("Cancel");

    press("Change calendar for James Kim");
    press("The calendar they get automatically");
    expect(screen.getByRole("dialog")).toHaveTextContent("From today. James gets a calendar automatically again.");
    await act(async () => press("Change calendar"));
    expect(hold.mock.calls[0][0].payload).toEqual({ personIds: ["p2"], choice: { kind: "USUAL" } });
  });
});

describe("the Details tab", () => {
  beforeEach(() => {
    tab = "details";
  });

  it("does not save without a name, and sends the version it started from", async () => {
    open();
    const name = screen.getByRole("textbox", { name: "Name" });
    fireEvent.change(name, { target: { value: " " } });
    await act(async () => press("Save"));
    expect(screen.getByText("Enter a name")).toBeInTheDocument();
    expect(sent).not.toHaveBeenCalled();

    fireEvent.change(name, { target: { value: "Night shift" } });
    fireEvent.click(screen.getByRole("radio", { name: "Star" }));
    await act(async () => press("Save"));
    expect(sent).toHaveBeenCalledWith("updateHolidayCalendarAction", [
      "cal", { name: "Night shift", icon: "STAR", weekendRule: "NONE", weekendOnly: null, version: 3 },
    ]);
  });

  it("says where a day for a lost holiday goes, and asks nothing about how long it lasts", () => {
    store.calendar = aCalendar({ weekendRule: "MANUAL_COMPENSATION" });
    open();
    expect(screen.getByText("Each such holiday adds 1 day to their Days in lieu balance.")).toBeInTheDocument();
    expect(screen.queryByText("Time off from today on is counted again after a change.")).not.toBeInTheDocument();
    expect(screen.getAllByRole("combobox")).toHaveLength(2);
  });

  it("keeps a rule for Sundays only, and shows the day apart from the rule", async () => {
    store.calendar = aCalendar({ weekendRule: "NEXT_WORKING_DAY", weekendOnly: "SUNDAY" });
    open();
    expect(screen.getByRole("combobox", { name: "For which days off" })).toHaveTextContent("Only Sunday");
    fireEvent.change(screen.getByRole("textbox", { name: "Name" }), { target: { value: "Ours" } });
    await act(async () => press("Save"));
    expect(sent.mock.lastCall?.[1][1]).toMatchObject({ weekendRule: "NEXT_WORKING_DAY", weekendOnly: "SUNDAY" });
  });

  it("gives a country's calendar nothing to save", () => {
    store.calendar = aCalendar({ official: true, name: "Lithuania", countryCode: "LT", icon: null });
    open();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Save" })).not.toBeInTheDocument();
    expect(screen.getByText("This follows the law of Lithuania, so it can’t be changed here.")).toBeInTheDocument();
  });

  it("offers Delete only to whoever may manage calendars", () => {
    const { unmount } = open();
    press("Delete");
    expect(screen.getByText("removing Support team")).toBeInTheDocument();
    unmount();
    manages = false;
    open();
    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
  });
});

describe("opened from an update in the inbox", () => {
  const change = { added: 1, moved: 1, removed: 0, fewer: 2, marked: ["2026-06-24"], on: "2026-05-04T08:00:00Z" };

  it("opens on the changed year, says what changed and rings its days alone", () => {
    store.years[2026] = [
      aHoliday({ holidayDate: "2026-06-24", endDate: "2026-06-24" }),
      aHoliday({ id: "h2", name: "New Year", holidayDate: "2026-01-01", endDate: "2026-01-01" }),
    ];
    render(<CalendarPage calendarId="cal" change={change} />);
    expect(screen.getByText(/marked on the calendar/).closest("[role=note]")).toHaveTextContent(
      /^1 day added, 1 moved on .*4 May.* · marked on the calendar · 2 time off requests now take fewer days$/,
    );
    const ringed = [...document.querySelectorAll("td button.ring-accent")].map((day) => day.getAttribute("aria-label"));
    expect(ringed).toEqual([expect.stringMatching(/^Midsummer, .*24 June/)]);
  });

  it("shows no strip and no ring otherwise", () => {
    open();
    expect(screen.queryByText(/marked on the calendar/)).not.toBeInTheDocument();
    expect(document.querySelectorAll("td button.ring-accent")).toHaveLength(0);
  });
});

it("says so when there is no such calendar", () => {
  store = { ...store, calendar: undefined, error: new NotFoundError("gone") };
  open();
  expect(screen.getAllByText("Calendar not found").length).toBeGreaterThan(0);
});
