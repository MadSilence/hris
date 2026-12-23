import { act, fireEvent, render, screen } from "@testing-library/react";
import type { HolidayWaySettings, SaveHolidayWay } from "@/models/publicHolidays/holidayCalendars";
import { CALENDARS, CHOICES, SETTINGS } from "@/test/fixtures/holidayWay";
import { FirstOpening } from "./FirstOpening";

let settings: HolidayWaySettings;
let refusal: Error | null;
const save = jest.fn<Promise<void>, [[SaveHolidayWay]]>();
const replace = jest.fn();

jest.mock("next/navigation", () => ({ useRouter: () => ({ replace }), usePathname: () => "/holidays" }));
jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: () => false }));
jest.mock("@/components/modules/publicHolidays/data", () => ({
  useCalendarChoices: () => ({ data: CHOICES, isLoading: false, isError: false }),
  useHolidayCalendars: () => ({ data: CALENDARS }),
  useHolidayWay: () => ({ data: settings, isError: false }),
  useHolidayMutation: () => ({ isPending: false, error: refusal, reset: jest.fn(), mutateAsync: save }),
}));

const press = async (name: RegExp | string) => act(async () => { fireEvent.click(screen.getByRole("button", { name })); });
const sent = () => save.mock.calls[0][0][0];

beforeEach(() => {
  jest.clearAllMocks();
  refusal = null;
  settings = { ...SETTINGS, way: null };
  save.mockResolvedValue(undefined);
});

describe("FirstOpening", () => {
  it("starts on By country and names no country, so a region can still be asked for", async () => {
    render(<FirstOpening />);
    await press("Add 3 calendars");
    expect(sent()).toEqual({ way: "BY_COUNTRY", lines: [], picked: [], version: 4 });
  });

  it("sends every office's calendar", async () => {
    render(<FirstOpening />);
    await press(/^By office/);
    await press("Add 2 calendars");
    expect(sent().lines.map((line) => [line.ref, line.choice.kind])).toEqual([["o1", "CALENDAR"], ["o2", "COUNTRY"]]);
  });

  it("gives everyone the company's calendar unless another is picked", async () => {
    render(<FirstOpening />);
    await press(/^The same for everyone/);
    expect(screen.getByText("16 holidays in 2027")).toBeInTheDocument();
    await press("Give to everyone");
    expect(sent()).toMatchObject({ way: "EVERYONE", companyCalendar: { kind: "CALENDAR", calendarId: "lt" }, lines: [] });
  });

  it("opens the mix only once it is saved", async () => {
    save.mockRejectedValueOnce(new Error("no"));
    render(<FirstOpening />);
    await press(/^Custom mix/);
    await press("Set up the mix");
    expect(replace).not.toHaveBeenCalled();
    await press("Set up the mix");
    expect(replace).toHaveBeenCalledWith("/holidays?tab=who", { scroll: false });
  });

  it("shows a refusal, and leaves out By office without offices", () => {
    refusal = new Error("That did not work");
    settings = { ...settings, offices: [], countries: [] };
    render(<FirstOpening />);
    expect(screen.getByRole("alert")).toHaveTextContent("That did not work");
    expect(screen.queryByRole("button", { name: /^By office/ })).not.toBeInTheDocument();
    expect(screen.getByText("Until they add one, people have Lithuania")).toBeInTheDocument();
    expect(screen.getByText("Nobody has a home address yet")).toBeInTheDocument();
  });
});
