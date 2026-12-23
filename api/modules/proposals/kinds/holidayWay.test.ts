import type { HolidayWayPreview, HolidayWayRow, HolidayWaySettings } from "@/models/publicHolidays/holidayCalendars";
import { partialMock } from "@/test/types";

const way = jest.fn();
const previewWay = jest.fn();
const saveWay = jest.fn();
jest.mock("@/api/modules/publicHolidays/calendars/services", () => ({
  hrisPublicHolidayCalendarsService: {
    way: () => way(),
    previewWay: (...args: unknown[]) => previewWay(...args),
    saveWay: (...args: unknown[]) => saveWay(...args),
    list: async () => [
      { name: "Lithuania", countryCode: "LT" },
      { name: "Georgia", countryCode: null },
      { name: "Germany · Berlin · Acme", countryCode: null },
    ],
    choices: async () => ({ countries: [{ name: "Germany", code: "DE" }, { name: "Georgia", code: "GE" }] }),
  },
}));

import { summaryInEnglish } from "../english";
import { holidayWayKind } from "./holidayWay";

const row = (kind: HolidayWayRow["kind"], ref: string, decided: boolean) =>
  partialMock<HolidayWayRow>({ kind, ref, decided, name: ref, choice: { kind: "COMPANY_CALENDAR" } });

const settings = partialMock<HolidayWaySettings>({
  way: "BY_OFFICE",
  version: 4,
  offices: [row("OFFICE", "o1", true), row("OFFICE", "o2", false)],
  countries: [row("COUNTRY", "DE", false), row("COUNTRY", "PL", true)],
  mix: [row("OFFICE", "o1", false)],
});

const preview = (over: Partial<HolidayWayPreview> = {}): HolidayWayPreview => ({
  changing: 2,
  moves: [
    { person: { id: "p1", name: "Daniel Cole", avatarUrl: null, jobName: null }, from: "Lithuania", to: "Germany · Bavaria" },
    { person: { id: "p2", name: "Emma Brown", avatarUrl: null, jobName: null }, from: "Lithuania", to: null },
  ],
  addedCalendars: ["Germany · Bavaria"],
  pickedByHand: 4,
  withoutAddress: 3,
  companyCalendarName: "Lithuania",
  linePeople: [],
  everyoneElse: 0,
  ...over,
});

describe("proposing holiday calendars", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    way.mockResolvedValue(settings);
    previewWay.mockResolvedValue(preview());
  });

  it("describes a switch of the way in words", async () => {
    const card = await holidayWayKind.preview({ way: "BY_COUNTRY" });
    expect(await summaryInEnglish(card)).toMatchObject({
      title: "Switch from By office to By country",
      people: 2,
      changes: [
        { name: "Daniel Cole", from: "Lithuania", to: "Germany · Bavaria" },
        { name: "Emma Brown", from: "Lithuania", to: "No public holidays" },
      ],
      notes: ["Adds 1 calendar: Germany · Bavaria", "4 people picked by hand keep theirs"],
      warnings: ["3 people have no home address yet and get Lithuania"],
    });
    expect(card.changes.map((change) => change.country)).toEqual(["DE", undefined]);
  });

  it("draws no flag on the company's own copy of a country's calendar", async () => {
    previewWay.mockResolvedValue(preview({ moves: [{ ...preview().moves[0], to: "Germany · Berlin · Acme" }] }));
    expect((await holidayWayKind.preview({ way: "BY_COUNTRY" })).changes[0].country).toBeUndefined();
  });

  it("names only the countries somebody decided about, so a region stays an open question", async () => {
    await holidayWayKind.preview({ way: "BY_COUNTRY" });
    expect(previewWay.mock.calls[0][0].lines.map((line: { ref: string }) => line.ref)).toEqual(["PL"]);
  });

  it("keeps the other offices when one changes, and saves what it showed", async () => {
    const args = { lines: [{ kind: "OFFICE" as const, ref: "o2", choice: { kind: "NO_HOLIDAYS" as const } }] };
    await holidayWayKind.preview(args);
    await holidayWayKind.apply(args);
    expect(saveWay).toHaveBeenCalledWith({
      way: "BY_OFFICE",
      lines: [
        { kind: "OFFICE", ref: "o1", choice: { kind: "COMPANY_CALENDAR" } },
        { kind: "OFFICE", ref: "o2", choice: { kind: "NO_HOLIDAYS" } },
      ],
      picked: [],
      version: 4,
    });
    expect(saveWay.mock.calls[0][0]).toEqual(previewWay.mock.calls[0][0]);
  });

  it("gives people a calendar by hand without touching the way", async () => {
    const card = await holidayWayKind.preview({ personIds: ["p1", "p2"], personChoice: { kind: "NO_HOLIDAYS" } });
    expect(previewWay.mock.calls[0][0]).toMatchObject({
      way: "BY_OFFICE",
      picked: [
        { personId: "p1", choice: { kind: "NO_HOLIDAYS" } },
        { personId: "p2", choice: { kind: "NO_HOLIDAYS" } },
      ],
    });
    expect((await summaryInEnglish(card)).title).toBe("Change the holiday calendar of 2 people");
    expect(card.done).toBeUndefined();
  });

  it("reads as another card once somebody else is moved", async () => {
    const before = await holidayWayKind.preview({ way: "BY_COUNTRY" });
    previewWay.mockResolvedValue(preview({ moves: preview().moves.slice(1) }));
    expect((await holidayWayKind.preview({ way: "BY_COUNTRY" })).fingerprint).not.toBe(before.fingerprint);
  });

  it("stays small enough to store when a switch moves thousands", async () => {
    const moves = Array.from({ length: 2000 }, (_, i) => ({
      person: { id: `p${i}`, name: `Person ${i}`, avatarUrl: null, jobName: null }, from: "Lithuania", to: "Germany",
    }));
    previewWay.mockResolvedValue(preview({ changing: 2000, moves }));
    const card = await holidayWayKind.preview({ way: "BY_COUNTRY" });
    expect(JSON.stringify(card).length).toBeLessThan(32 * 1024);
    expect((await summaryInEnglish(card)).notes?.[0]).toBe("And 1,900 more people");
  });

  it.each([
    [{ way: "BY_OFFICE" as const }, "already"],
    [{ personIds: ["p1"] }, "together"],
    [{ way: "EVERYONE" as const, lines: [{ kind: "OFFICE" as const, ref: "o1", choice: { kind: "NO_HOLIDAYS" as const } }] }, "no lines"],
  ])("proposes nothing for %j", async (args, reason) => {
    expect((await holidayWayKind.preview(args)).blocked).toContain(reason);
    expect(previewWay).not.toHaveBeenCalled();
  });
});
