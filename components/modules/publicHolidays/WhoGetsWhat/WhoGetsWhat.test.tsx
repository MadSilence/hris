import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { HolidayWaySettings, SaveHolidayWay } from "@/models/publicHolidays/holidayCalendars";
import { CALENDARS, CHOICES, SETTINGS } from "@/test/fixtures/holidayWay";
import { WhoGetsWhat } from "./WhoGetsWhat";
import { draftOf, moveRow, rowId } from "./wayDraft";

let settings: HolidayWaySettings;
const save = jest.fn<Promise<void>, [[SaveHolidayWay]]>();
const preview = jest.fn();
const replace = jest.fn();

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn(), replace }) }));
jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: () => false }));
jest.mock("@/components/audience/hooks/useSegmentResolve", () => ({
  useSegmentResolve: () => ({
    items: [{ id: "p1", firstName: "Anna", lastName: "Bell" }, { id: "p2", firstName: "James", lastName: "Kim" }],
    isLoading: false, isError: false, hasNextPage: false, isFetchingNextPage: false, fetchNextPage: jest.fn(), refetch: jest.fn(),
  }),
}));
jest.mock("@/components/modules/settings/modules/teams/hooks/useTeams/useTeams", () => ({
  useTeams: () => ({
    data: [{ id: "t1", name: "Support team", status: "ACTIVE" }, { id: "t2", name: "Design", status: "ACTIVE" }, { id: "t3", name: "Old team", status: "ARCHIVED" }],
    isLoading: false, isError: false, refetch: jest.fn(),
  }),
}));
jest.mock("@/components/modules/publicHolidays/data", () => {
  const { useState } = jest.requireActual<typeof import("react")>("react");
  return {
    useCalendarChoices: () => ({ data: CHOICES, isLoading: false, isError: false }),
    useHolidayCalendars: () => ({ data: CALENDARS }),
    useHolidayWay: () => ({ data: settings, isError: false }),
    useHolidayWayPreview: (body: SaveHolidayWay | null) => ({ data: body ? preview(body) : undefined, error: null, refetch: jest.fn() }),
    useHolidayMutation: () => {
      const [error, setError] = useState<Error | null>(null);
      return {
        isPending: false,
        error,
        reset: () => setError(null),
        mutateAsync: async (args: [SaveHolidayWay]) => {
          try {
            await save(args);
          } catch (refusal) {
            setError(refusal as Error);
            throw refusal;
          }
        },
      };
    },
  };
});

const field = (name: string) => screen.getByRole("combobox", { name: `Calendar for ${name}` });
const pick = (name: string, option: string) => {
  fireEvent.click(field(name));
  fireEvent.click(screen.getAllByRole("option").find((row) => row.textContent?.startsWith(option))!);
};
const press = async (name: string) => act(async () => { fireEvent.click(screen.getByRole("button", { name })); });

beforeAll(() => {
  global.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} } as unknown as typeof ResizeObserver;
  Element.prototype.hasPointerCapture ??= () => false;
  Element.prototype.scrollIntoView ??= () => {};
});
beforeEach(() => {
  jest.clearAllMocks();
  settings = SETTINGS;
  save.mockResolvedValue(undefined);
  preview.mockImplementation((body: SaveHolidayWay) => ({
    changing: 2, moves: [], addedCalendars: ["Estonia"], pickedByHand: 1, withoutAddress: 1,
    companyCalendarName: "Lithuania", linePeople: body.lines.map(() => 7), everyoneElse: 5,
  }));
});

describe("WhoGetsWhat", () => {
  it("sends only the countries somebody decided about, and the region just picked", async () => {
    render(<WhoGetsWhat />);
    expect(screen.getByText("Holidays there depend on the region")).toBeInTheDocument();
    pick("Germany", "National holidays only");
    expect(screen.queryByText("Holidays there depend on the region")).not.toBeInTheDocument();
    expect(screen.getByText("You have unsaved changes.")).toBeInTheDocument();
    await press("Save");
    expect(save).toHaveBeenCalledWith([{
      way: "BY_COUNTRY",
      lines: [
        { kind: "COUNTRY", ref: "DE", choice: { kind: "COUNTRY", countryCode: "DE", regionCode: null } },
        { kind: "COUNTRY", ref: "LT", choice: { kind: "CALENDAR", calendarId: "acme" } },
      ],
      picked: [],
      version: 4,
    }]);
  });

  it("has nothing to save when a field goes back to the same calendar under another name", async () => {
    settings = { ...SETTINGS, way: "EVERYONE" };
    render(<WhoGetsWhat />);
    pick("All people", "Estonia");
    expect(screen.getByText("You have unsaved changes.")).toBeInTheDocument();
    pick("All people", "Lithuania");
    expect(screen.getByText("All changes are saved.")).toBeInTheDocument();
    await press("Save");
    expect(save).not.toHaveBeenCalled();
  });

  it("keeps the edits and the version they were made over when the save is refused", async () => {
    settings = { ...SETTINGS, way: "EVERYONE" };
    save.mockRejectedValue(new Error("Somebody else changed this"));
    const view = render(<WhoGetsWhat />);
    pick("All people", "Estonia");
    settings = { ...settings, version: 5 };
    view.rerender(<WhoGetsWhat />);
    await press("Save");
    expect(save.mock.calls[0][0][0]).toMatchObject({ companyCalendar: { kind: "COUNTRY", countryCode: "EE" }, version: 4 });
    expect(screen.getByText("Somebody else changed this")).toBeInTheDocument();
    expect(field("All people")).toHaveValue("Estonia");
  });

  it("asks before another way, and Switch saves that way's rows", async () => {
    render(<WhoGetsWhat />);
    await press("By office Everyone gets the calendar of their office.");
    const window = screen.getByRole("dialog", { name: "Switch to By office?" });
    expect(within(window).getByText("1 calendar")).toBeInTheDocument();
    expect(within(window).queryByText(/no home address/)).not.toBeInTheDocument();
    expect(save).not.toHaveBeenCalled();
    await act(async () => { fireEvent.click(within(window).getByRole("button", { name: "Switch" })); });
    expect(save.mock.calls[0][0][0]).toMatchObject({ way: "BY_OFFICE", version: 4, picked: [] });
    expect(save.mock.calls[0][0][0].lines.map((line) => line.ref)).toEqual(["o1", "o2"]);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("does not offer By office to a company with no offices", () => {
    settings = { ...SETTINGS, offices: [] };
    render(<WhoGetsWhat />);
    expect(within(screen.getByRole("group", { name: "How people get their calendar" })).getAllByRole("button")).toHaveLength(3);
  });

  it("adds a line to the mix, counts it, and does not save it without a calendar", async () => {
    settings = { ...SETTINGS, way: "MIX" };
    render(<WhoGetsWhat />);
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    await user.click(screen.getByRole("button", { name: "Add a line" }));
    await user.click(await screen.findByRole("menuitem", { name: "Team" }));
    const teams = await screen.findByRole("combobox", { name: "Team" });
    expect(teams).toHaveFocus();
    expect(screen.getAllByRole("option").map((row) => row.textContent)).toEqual(["Design"]);
    await user.click(screen.getByRole("option"));
    expect(screen.getAllByText("7 people")).toHaveLength(3);

    await press("Save");
    expect(save).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("Pick a calendar");

    pick("Design", "Country they live in");
    await press("Save");
    expect(save.mock.calls[0][0][0].lines[2]).toEqual({ kind: "TEAM", ref: "t2", choice: { kind: "COUNTRY_THEY_LIVE_IN" } });
  });

  it("takes a line off, down to none", async () => {
    settings = { ...SETTINGS, way: "MIX" };
    render(<WhoGetsWhat />);
    await press("Remove Vilnius office");
    await press("Remove Support team");
    await press("Save");
    expect(save.mock.calls[0][0][0].lines).toEqual([]);
  });

  it("gives everyone else the country they live in, or the company's calendar again", async () => {
    settings = { ...SETTINGS, way: "MIX" };
    render(<WhoGetsWhat />);
    pick("Everyone else", "Country they live in");
    await press("Save");
    expect(save.mock.calls[0][0][0].everyoneElse).toEqual({ kind: "COUNTRY_THEY_LIVE_IN" });
  });

  it("sends only the people whose hand-picked calendar changed", async () => {
    render(<WhoGetsWhat />);
    await press("Add a person");
    expect(screen.getAllByRole("option").map((row) => row.textContent)).toEqual(["JKJames Kim"]);
    fireEvent.click(screen.getByRole("option"));
    pick("James Kim", "No public holidays");
    pick("Anna Bell", "Their usual calendar");
    await press("Save");
    expect(save.mock.calls[0][0][0].picked).toEqual([
      { personId: "p1", choice: { kind: "USUAL" } },
      { personId: "p2", choice: { kind: "NO_HOLIDAYS" } },
    ]);
  });

  it("holds a press on the page's other tab while there are changes", async () => {
    render(<><a href="?tab=calendars">Calendars</a><WhoGetsWhat /></>);
    pick("Estonia", "Lithuania");
    await act(async () => { fireEvent.click(screen.getByText("Calendars")); });
    expect(replace).not.toHaveBeenCalled();
    await press("Don’t save");
    expect(replace).toHaveBeenCalledWith("/?tab=calendars", { scroll: false });
  });
});

describe("moveRow", () => {
  const rows = draftOf({ ...SETTINGS, mix: [...SETTINGS.mix, { ...SETTINGS.mix[1], ref: "t2" }] }, "MIX").rows;
  it("puts a line where it was dropped, both ways", () => {
    expect(moveRow(rows, "TEAM:t2", "OFFICE:o1").map(rowId)).toEqual(["TEAM:t2", "OFFICE:o1", "TEAM:t1"]);
    expect(moveRow(rows, "OFFICE:o1", "TEAM:t2").map(rowId)).toEqual(["TEAM:t1", "TEAM:t2", "OFFICE:o1"]);
  });
});
