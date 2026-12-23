import { hrisPublicHolidayCalendarsService } from "@/api/modules/publicHolidays/calendars/services";
import type {
  CalendarChoice,
  HolidayLineKind,
  HolidayWay,
  HolidayWayPreview,
  HolidayWaySettings,
  SaveHolidayWay,
} from "@/models/publicHolidays/holidayCalendars";
import { phrase, type Words } from "@/models/proposals/proposalWords";
import type { ProposalNote } from "../dto";
import type { ProposalKind } from "./proposalKind";

export const HOLIDAY_WAYS = ["EVERYONE", "BY_OFFICE", "BY_COUNTRY", "MIX"] as const satisfies readonly HolidayWay[];

export type HolidayWayArgs = {
  way?: HolidayWay;
  companyCalendar?: CalendarChoice;
  /** For the mix, the whole list, top first; for offices and countries, only the rows that change. */
  lines?: { kind: HolidayLineKind; ref: string; choice: CalendarChoice }[];
  personIds?: string[];
  personChoice?: CalendarChoice;
};

/** The stored card stays small however many people a switch moves; the rest are counted in a line under them. */
const MOST_ROWS = 100;

type Line = SaveHolidayWay["lines"][number];

const linesFor = (settings: HolidayWaySettings, way: HolidayWay, changed: Line[] | undefined): Line[] => {
  if (way === "EVERYONE") return [];
  if (way === "MIX" && changed) return changed;
  // A country nobody decided about follows its own calendar; naming it would settle its region for the reader.
  const rows = way === "BY_OFFICE" ? settings.offices : way === "MIX" ? settings.mix : settings.countries.filter((r) => r.decided);
  const byRef = new Map(rows.map(({ kind, ref, choice }): [string, Line] => [ref, { kind, ref, choice }]));
  for (const line of changed ?? []) byRef.set(line.ref, line);
  return [...byRef.values()];
};

const requestOf = (settings: HolidayWaySettings, way: HolidayWay, args: HolidayWayArgs): SaveHolidayWay => {
  const { personChoice } = args;
  return {
    way,
    ...(args.companyCalendar && { companyCalendar: args.companyCalendar }),
    lines: linesFor(settings, way, args.lines),
    picked: personChoice ? (args.personIds ?? []).map((personId) => ({ personId, choice: personChoice })) : [],
    version: settings.version,
  };
};

/** Why the arguments ask for nothing that can be done, or null. */
const problemOf = (settings: HolidayWaySettings, args: HolidayWayArgs): string | null => {
  if (Boolean(args.personIds?.length) !== Boolean(args.personChoice)) {
    return "Give personIds and personChoice together.";
  }
  if (!args.way && !settings.way) return "The company has not picked a way yet: give one.";
  if (args.lines?.length && (args.way ?? settings.way) === "EVERYONE") {
    return "Everyone gets the company's calendar this way: it has no lines. Give another way, or companyCalendar.";
  }
  const switches = args.way !== undefined && args.way !== settings.way;
  if (!switches && !args.companyCalendar && !args.lines && !args.personIds?.length) {
    return "The company already gives holiday calendars this way.";
  }
  return null;
};

const titleOf = (settings: HolidayWaySettings, way: HolidayWay, args: HolidayWayArgs, preview: HolidayWayPreview): Words => {
  if (way !== settings.way) return phrase("title.holidayWay", { from: settings.way ?? "NONE", to: way });
  if (args.lines || args.companyCalendar) return phrase("title.holidayLines");
  const count = args.personIds?.length ?? 0;
  const name = count === 1 ? preview.moves[0]?.person.name : undefined;
  return phrase("title.holidayPeople", { count, hasName: name ? "yes" : "no", name: name ?? "" });
};

/** The country behind a calendar's name, for its flag. A calendar the change adds is named after its place. */
const countriesByName = async (): Promise<(name: string) => string | undefined> => {
  const [calendars, choices] = await Promise.all([
    hrisPublicHolidayCalendarsService.list(),
    hrisPublicHolidayCalendarsService.choices(),
  ]);
  const known = new Map<string, string>();
  const own = new Set<string>();
  for (const { name, code } of choices.countries) known.set(name, code);
  for (const { name, countryCode } of calendars) {
    if (countryCode) known.set(name, countryCode);
    else own.add(name);
  }
  return (name) => (own.has(name) ? undefined : (known.get(name) ?? known.get(name.split(" · ")[0])));
};

/** Another way of giving out holiday calendars, or another calendar for some people, through Who gets what's own save. */
export const holidayWayKind: ProposalKind<HolidayWayArgs> = {
  operation: "propose_holiday_calendars",
  preview: async (args) => {
    const settings = await hrisPublicHolidayCalendarsService.way();
    const problem = problemOf(settings, args);
    const way = args.way ?? settings.way;
    if (problem || !way) {
      return { title: phrase("title.holidayLines"), changes: [], blocked: problem ?? "Give a way.", fingerprint: "" };
    }
    const request = requestOf(settings, way, args);
    const [preview, countryOf] = await Promise.all([hrisPublicHolidayCalendarsService.previewWay(request), countriesByName()]);
    const switches = way !== settings.way;
    const none = phrase("value.noHolidays");
    const readsAddresses = way === "BY_COUNTRY" || request.lines.some((line) => line.choice.kind === "COUNTRY_THEY_LIVE_IN");

    const notes: ProposalNote[] = [];
    const hidden = preview.moves.length - MOST_ROWS;
    if (hidden > 0) notes.push({ about: "people", text: phrase("note.morePeople", { count: hidden }) });
    if (preview.changing === 0) notes.push({ about: "people", text: phrase("note.nobodyMoves") });
    if (preview.addedCalendars.length > 0) {
      notes.push({
        about: "calendar",
        text: phrase("note.calendarsAdded", { count: preview.addedCalendars.length, names: preview.addedCalendars.join(", ") }),
      });
    }
    if (switches && !args.personIds?.length && preview.pickedByHand > 0) {
      notes.push({ about: "people", text: phrase("note.pickedByHand", { count: preview.pickedByHand }) });
    }

    return {
      title: titleOf(settings, way, args, preview),
      people: preview.changing,
      changes: preview.moves.slice(0, MOST_ROWS).map(({ person, from, to }) => {
        const country = to ? countryOf(to) : undefined;
        return {
          name: person.name,
          from: from ?? none,
          to: to ?? none,
          person: { avatarUrl: person.avatarUrl },
          ...(country && { country }),
        };
      }),
      warnings:
        readsAddresses && preview.withoutAddress > 0
          ? [phrase("warning.noHomeAddress", {
              count: preview.withoutAddress,
              hasCalendar: preview.companyCalendarName ? "yes" : "no",
              calendar: preview.companyCalendarName ?? "",
            })]
          : [],
      notes,
      ...(switches && { done: phrase("done.holidayWay", { to: way }) }),
      fingerprint: JSON.stringify([
        settings.version,
        settings.way,
        request.lines,
        preview.moves.map((m) => `${m.person.id}:${m.to ?? ""}`).sort().reduce(hash, 5381),
        preview.addedCalendars,
        preview.pickedByHand,
        preview.withoutAddress,
      ]),
    };
  },
  apply: async (args) => {
    const settings = await hrisPublicHolidayCalendarsService.way();
    const way = args.way ?? settings.way;
    if (!way) throw new Error("No way of giving out calendars to keep");
    await hrisPublicHolidayCalendarsService.saveWay(requestOf(settings, way, args));
    return { way };
  },
};

/** Short enough to store whoever and however many the moves are. */
const hash = (seed: number, text: string): number => {
  let out = seed;
  for (let i = 0; i < text.length; i++) out = (out * 33 + text.charCodeAt(i)) % 4294967296;
  return out;
};
