import type {
  CalendarChoice,
  HolidayLineKind,
  HolidayPerson,
  HolidayWay,
  HolidayWayRow,
  HolidayWaySettings,
  SaveHolidayWay,
} from "@/models/publicHolidays/holidayCalendars";
import { putListOver, putOver } from "@/lib/changedFields";

/** A row being edited; `choice: null` waits for a calendar. */
export type DraftRow = Omit<HolidayWayRow, "choice" | "people"> & {
  choice: CalendarChoice | null;
  /** `null` until the server counts a line that is not saved yet. */
  people: number | null;
  touched: boolean;
  /** The row had the company's calendar, so its field offers it. */
  company: boolean;
};
export type DraftPick = {
  person: HolidayPerson;
  choice: CalendarChoice | null;
  /** The person has no hand-picked calendar on the server yet. */
  added: boolean;
};
export type WayDraft = {
  version: number;
  way: HolidayWay;
  companyCalendar: CalendarChoice | null;
  /** The mix's last row when it does not give the company's calendar. */
  everyoneElse: CalendarChoice | null;
  rows: DraftRow[];
  picked: DraftPick[];
};
type KeyOf = (choice: CalendarChoice) => string;

export const rowId = (row: { kind: HolidayLineKind; ref: string }) => `${row.kind}:${row.ref}`;

const toRow = (row: HolidayWayRow): DraftRow => ({ ...row, touched: false, company: row.choice.kind === "COMPANY_CALENDAR" });

const rowsOf = (settings: HolidayWaySettings, way: HolidayWay): HolidayWayRow[] =>
  way === "BY_OFFICE" ? settings.offices : way === "BY_COUNTRY" ? settings.countries : way === "MIX" ? settings.mix : [];

/** The settings as `way` would show them, before anybody changes anything. */
export const draftOf = (settings: HolidayWaySettings, way: HolidayWay): WayDraft => ({
  version: settings.version,
  way,
  companyCalendar: settings.companyCalendarId ? { kind: "CALENDAR", calendarId: settings.companyCalendarId } : null,
  everyoneElse: way === "MIX" && settings.everyoneElseChoice.kind !== "COMPANY_CALENDAR" ? settings.everyoneElseChoice : null,
  rows: rowsOf(settings, way).map(toRow),
  picked: settings.picked.map((one) => ({ ...one, added: false })),
});

export const newLine = (kind: HolidayLineKind, ref: string, name: string, choice: CalendarChoice | null): DraftRow => ({
  kind,
  ref,
  name,
  choice,
  people: null,
  decided: false,
  headquarters: false,
  regionNeeded: false,
  touched: true,
  company: choice?.kind === "COMPANY_CALENDAR",
});

export const moveRow = (rows: DraftRow[], from: string, to: string): DraftRow[] => {
  const moved = rows.find((row) => rowId(row) === from);
  const at = rows.findIndex((row) => rowId(row) === to);
  if (!moved || at < 0) return rows;
  const next = rows.filter((row) => row !== moved);
  next.splice(at, 0, moved);
  return next;
};

/** The row's region is still to be picked. */
export const asksForRegion = (row: DraftRow) => row.regionNeeded && !row.touched;

/** Two drafts that read the same save the same. */
export const signature = (draft: WayDraft, keyOf: KeyOf): string => {
  const key = (choice: CalendarChoice | null) => (choice ? keyOf(choice) : null);
  return JSON.stringify([
    key(draft.companyCalendar),
    key(draft.everyoneElse),
    draft.rows.map((row) => [rowId(row), asksForRegion(row) ? "region" : key(row.choice)]),
    draft.picked.map((one) => [one.person.id, key(one.choice)]).sort(),
  ]);
};

/** What was changed here, over what somebody else saved meanwhile. */
export const moveOnto = (theirs: WayDraft, from: WayDraft, mine: WayDraft): WayDraft => ({
  ...putOver(theirs, from, mine),
  version: theirs.version,
  rows: putListOver(theirs.rows, from.rows, mine.rows, rowId),
  picked: putListOver(theirs.picked, from.picked, mine.picked, (one) => one.person.id),
});

/** How many things differ: a calendar given, a line added, dropped or moved, a person picked. */
export const changeCount = (draft: WayDraft, stored: WayDraft, keyOf: KeyOf): number => {
  const [was, now] = [stored, draft].map((one) => JSON.parse(signature(one, keyOf)) as [unknown, unknown, [string, unknown][], [string, unknown][]]);
  const listed = (before: [string, unknown][], after: [string, unknown][]) => {
    const [old, next] = [new Map(before), new Map(after)];
    const differ = [...new Set([...old.keys(), ...next.keys()])].filter((key) => old.get(key) !== next.get(key)).length;
    return differ || (JSON.stringify(before) === JSON.stringify(after) ? 0 : 1);
  };
  return Number(was[0] !== now[0]) + Number(was[1] !== now[1]) + listed(was[2], now[2]) + listed(was[3], now[3]);
};

export const isComplete = (draft: WayDraft) =>
  draft.rows.every((row) => row.choice !== null) && draft.picked.every((one) => one.choice !== null);

/**
 * What a save sends. Only a country somebody decided about is named: the others follow the country's own calendar,
 * and naming them would answer the question about the region for the reader.
 */
export const requestOf = (draft: WayDraft, stored: WayDraft, keyOf: KeyOf): SaveHolidayWay => {
  const before = new Map(stored.picked.map((one) => [one.person.id, one.choice]));
  const companyChanged =
    draft.companyCalendar !== null &&
    (stored.companyCalendar === null || keyOf(draft.companyCalendar) !== keyOf(stored.companyCalendar));
  return {
    way: draft.way,
    ...(companyChanged && { companyCalendar: draft.companyCalendar }),
    lines: draft.rows.flatMap(({ kind, ref, choice, decided, touched }) =>
      choice && (draft.way !== "BY_COUNTRY" || decided || touched) ? [{ kind, ref, choice }] : [],
    ),
    ...(draft.everyoneElse && { everyoneElse: draft.everyoneElse }),
    picked: draft.picked.flatMap(({ person, choice }) => {
      const was = before.get(person.id);
      return choice && (!was || keyOf(was) !== keyOf(choice)) ? [{ personId: person.id, choice }] : [];
    }),
    version: draft.version,
  };
};
