import type { TimeOffBusyDayDTO } from "@/api/modules/timeOff/timeOffBusyTimes/dto";
import { dateToISO, isoToDate } from "@/lib/date";

/** What one busy time says about the picked days. */
export type BusySpell = {
  name: string;
  note: string | null;
  stops: boolean;
  closed: boolean;
  group: string | null;
  /** How many are away on every one of its days, at the least. */
  away: number;
  spans: { start: string; end: string }[];
};

const nextDay = (iso: string) => {
  const d = isoToDate(iso);
  return dateToISO(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1));
};

/** The held days by busy time, each with its days joined into stretches; the ones that stop the request first. */
export const busySpells = (days: readonly TimeOffBusyDayDTO[]): BusySpell[] => {
  const spells = new Map<string, BusySpell>();
  for (const day of [...days].sort((a, b) => a.date.localeCompare(b.date))) {
    const key = JSON.stringify([day.name, day.group, day.closed, day.stops]);
    const spell = spells.get(key);
    if (!spell) {
      const { name, note, stops, closed, group, away } = day;
      spells.set(key, { name, note, stops, closed, group, away, spans: [{ start: day.date, end: day.date }] });
      continue;
    }
    spell.away = Math.min(spell.away, day.away);
    const last = spell.spans[spell.spans.length - 1];
    if (nextDay(last.end) === day.date) last.end = day.date;
    else if (last.end !== day.date) spell.spans.push({ start: day.date, end: day.date });
  }
  return [...spells.values()].sort((a, b) => Number(b.stops) - Number(a.stops));
};
